import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:patient_app/models/emergency_model.dart';
import 'package:patient_app/utils/constants.dart';

class EmergencyService {
  final String? token;

  EmergencyService({this.token});

  String _resolveToken(String? t) {
    final res = t ?? token;
    if (res == null || res.isEmpty) {
      throw Exception('Authorization token missing');
    }
    return res;
  }

  Map<String, dynamic> _decode(http.Response response) {
    if (response.body.isEmpty) return const <String, dynamic>{};

    try {
      final decoded = jsonDecode(response.body);
      return decoded is Map<String, dynamic>
          ? decoded
          : const <String, dynamic>{};
    } on FormatException {
      return const <String, dynamic>{};
    }
  }

  String _failure(
    Map<String, dynamic> data,
    http.Response response,
    String fallback,
  ) {
    return data["message"] ??
        data["msg"] ??
        "$fallback (server returned ${response.statusCode})";
  }

  Future<EmergencyModel> createEmergency({
    String? token,
    String? hospitalId,
    required double latitude,
    required double longitude,
    required String reason,
    String message = "",
  }) async {
    final authToken = _resolveToken(token);
    final body = <String, dynamic>{
      "latitude": latitude,
      "longitude": longitude,
      "reason": reason,
      "message": message,
    };
    if (hospitalId != null && hospitalId.isNotEmpty) {
      body["hospitalId"] = hospitalId;
    }

    final response = await http.post(
      Uri.parse("$baseUrl/emergency"),
      headers: {
        "Authorization": "Bearer $authToken",
        "Content-Type": "application/json",
      },
      body: jsonEncode(body),
    );

    final data = _decode(response);

    if (response.statusCode == 201 || response.statusCode == 409 || response.statusCode == 200) {
      final emergency = data["emergency"] ?? data["data"];
      if (emergency is Map<String, dynamic>) {
        return EmergencyModel.fromJson(emergency);
      }
    }

    throw Exception(_failure(data, response, "Emergency request failed"));
  }

  Future<EmergencyModel?> getActiveEmergency([String? token]) async {
    final authToken = _resolveToken(token);
    final response = await http.get(
      Uri.parse("$baseUrl/emergency/my/active"),
      headers: {
        "Authorization": "Bearer $authToken",
      },
    );

    if (response.statusCode == 404) {
      return null;
    }

    final data = _decode(response);

    if (response.statusCode == 200) {
      final emergency = data["emergency"] ?? data["data"];
      return emergency is Map<String, dynamic>
          ? EmergencyModel.fromJson(emergency)
          : null;
    }

    throw Exception(
      _failure(data, response, "Failed to load emergency status"),
    );
  }

  Future<EmergencyModel> cancelEmergency({
    String? token,
    required String emergencyId,
  }) async {
    final authToken = _resolveToken(token);
    final response = await http.patch(
      Uri.parse("$baseUrl/emergency/$emergencyId/cancel"),
      headers: {
        "Authorization": "Bearer $authToken",
      },
    );

    final data = _decode(response);

    if (response.statusCode == 200) {
      final emergency = data["emergency"] ?? data["data"];
      if (emergency is Map<String, dynamic>) {
        return EmergencyModel.fromJson(emergency);
      }
    }

    throw Exception(
      _failure(data, response, "Could not cancel the request"),
    );
  }
}
