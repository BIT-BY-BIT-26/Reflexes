class Medicine {
  final String id;
  final String medicineName;
  final String strength;
  final String batchNumber;
  final DateTime? manufacturingDate;
  final DateTime? expiryDate;
  final DateTime? nearestExpiry;
  final double price;
  final int totalStock;
  final String category;
  final String manufacturer;
  final String description;
  final String addedVia;

  Medicine({
    this.id = '',
    required this.medicineName,
    required this.strength,
    this.batchNumber = '',
    this.manufacturingDate,
    this.expiryDate,
    this.nearestExpiry,
    required this.price,
    required this.totalStock,
    required this.category,
    required this.manufacturer,
    required this.description,
    this.addedVia = 'MANUAL',
  });

  int get stock => totalStock;

  bool get isLowStock => totalStock > 0 && totalStock <= 10;

  String get displayName =>
      strength.isEmpty ? medicineName : "$medicineName $strength";

  factory Medicine.fromJson(Map<String, dynamic> json) {
    final stockVal = (json['totalStock'] ?? json['stock'] ?? 0) as num;
    final exp = json['nearestExpiry'] ?? json['expiryDate'];

    return Medicine(
      id: json['_id']?.toString() ?? json['id']?.toString() ?? '',
      medicineName: json['medicineName'] ?? '',
      strength: json['strength'] ?? '',
      batchNumber: json['batchNumber'] ?? '',
      manufacturingDate: json['manufacturingDate'] != null
          ? DateTime.tryParse(json['manufacturingDate'].toString())
          : null,
      expiryDate: json['expiryDate'] != null
          ? DateTime.tryParse(json['expiryDate'].toString())
          : null,
      nearestExpiry: exp != null ? DateTime.tryParse(exp.toString()) : null,
      price: (json['price'] as num?)?.toDouble() ?? 0.0,
      totalStock: stockVal.toInt(),
      category: json['category'] ?? '',
      manufacturer: json['manufacturer'] ?? '',
      description: json['description'] ?? '',
      addedVia: json['addedVia'] ?? 'MANUAL',
    );
  }
}
