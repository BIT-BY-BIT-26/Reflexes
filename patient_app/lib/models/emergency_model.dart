/// Ambulance details, filled in by the hospital once it reaches
/// AMBULANCE_ASSIGNED. Before that the backend sends empty strings.
class EmergencyAmbulance {
  final String vehicleNumber;
  final String driverName;
  final String driverPhone;

  EmergencyAmbulance({
    required this.vehicleNumber,
    required this.driverName,
    required this.driverPhone,
  });

  bool get isAssigned =>
      vehicleNumber.isNotEmpty || driverName.isNotEmpty || driverPhone.isNotEmpty;

  factory EmergencyAmbulance.fromJson(Map<String, dynamic> json) {
    return EmergencyAmbulance(
      vehicleNumber: json["vehicleNumber"] ?? "",
      driverName: json["driverName"] ?? "",
      driverPhone: json["driverPhone"] ?? "",
    );
  }
}

typedef AmbulanceModel = EmergencyAmbulance;

class EmergencyModel {
  static const List<String> cancellableStatuses = [
    "REQUESTED",
    "ACKNOWLEDGED",
    "AMBULANCE_ASSIGNED",
    "ON_THE_WAY",
  ];

  static const List<String> statusFlow = [
    "REQUESTED",
    "ACKNOWLEDGED",
    "AMBULANCE_ASSIGNED",
    "ON_THE_WAY",
    "ARRIVED",
    "PATIENT_PICKED",
    "COMPLETED",
  ];

  final String id;
  final String status;
  final String reason;
  final String message;
  final DateTime? createdAt;
  final DateTime? cancelledAt;
  final EmergencyAmbulance ambulance;
  final List<double> coordinates;

  final String hospitalId;
  final String? hospitalName;
  final String? hospitalPhone;
  final String? hospitalCity;
  final String? hospitalState;

  EmergencyModel({
    required this.id,
    required this.status,
    required this.reason,
    required this.message,
    required this.createdAt,
    this.cancelledAt,
    required this.ambulance,
    required this.hospitalId,
    this.coordinates = const [],
    this.hospitalName,
    this.hospitalPhone,
    this.hospitalCity,
    this.hospitalState,
  });

  String get hospital => hospitalId;

  double? get longitude {
    if (coordinates.length < 2) return null;
    return coordinates[0];
  }

  double? get latitude {
    if (coordinates.length < 2) return null;
    return coordinates[1];
  }

  int get stepIndex => statusFlow.indexOf(status);

  bool get isCompleted => status == "COMPLETED";

  bool get isCancelled => status == "CANCELLED";

  bool get isClosed => isCompleted || isCancelled;

  bool get canCancel => cancellableStatuses.contains(status);

  bool get hasAmbulance => ambulance.isAssigned;

  factory EmergencyModel.fromJson(Map<String, dynamic> json) {
    final hospital = json["hospital"];
    final isPopulated = hospital is Map<String, dynamic>;

    List<double> parsedCoordinates = [];
    if (json['location']?['coordinates'] != null) {
      try {
        parsedCoordinates = List<double>.from(
          (json['location']['coordinates'] as List)
              .map((e) => (e as num).toDouble()),
        );
      } catch (_) {}
    }

    return EmergencyModel(
      id: json["_id"] ?? json["id"] ?? "",
      status: json["status"] ?? "REQUESTED",
      reason: json["reason"] ?? "OTHER",
      message: json["message"] ?? "",
      createdAt: json["createdAt"] != null
          ? DateTime.tryParse(json["createdAt"])
          : null,
      cancelledAt: json["cancelledAt"] != null
          ? DateTime.tryParse(json["cancelledAt"])
          : null,
      ambulance: EmergencyAmbulance.fromJson(
        json["ambulance"] is Map<String, dynamic>
            ? json["ambulance"]
            : const <String, dynamic>{},
      ),
      coordinates: parsedCoordinates,
      hospitalId: isPopulated ? (hospital["_id"] ?? "") : (hospital ?? "").toString(),
      hospitalName: isPopulated ? hospital["name"] : null,
      hospitalPhone: isPopulated ? hospital["phone_number"] : null,
      hospitalCity: isPopulated ? hospital["city"] : null,
      hospitalState: isPopulated ? hospital["state"] : null,
    );
  }
}

class EmergencyReason {
  static const Map<String, String> labels = {
    "CHEST_PAIN": "Chest pain",
    "BREATHING_DIFFICULTY": "Difficulty breathing",
    "ACCIDENT": "Accident / injury",
    "UNCONSCIOUS": "Unconscious",
    "SEVERE_PAIN": "Severe pain",
    "OTHER": "Other",
  };

  static String label(String value) => labels[value] ?? value;
}
