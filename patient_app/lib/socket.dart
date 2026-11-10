import 'package:patient_app/utils/constants.dart';
import 'package:socket_io_client/socket_io_client.dart' as IO;

/// The app's single Socket.IO connection.
class SocketService {
  static final SocketService _instance = SocketService._internal();

  factory SocketService() => _instance;

  SocketService._internal();

  IO.Socket? _socket;

  IO.Socket? get socket => _socket;
  set socket(IO.Socket? s) => _socket = s;

  String? _token;

  final Map<String, Map<Function, dynamic Function(dynamic)>> _handlers = {};

  bool get isConnected => _socket?.connected ?? false;

  /// Opens the shared authenticated connection. Safe to call from several
  /// screens - it is a no-op once connected with the same token.
  void connect(String token) {
    if (_socket != null && _token == token) {
      if (!_socket!.connected) {
        _socket!.connect();
      }
      return;
    }

    if (_socket != null) {
      disconnect();
    }

    _token = token;

    _socket = IO.io(
      socketUrl,
      IO.OptionBuilder()
          .setTransports(['websocket'])
          .setAuth({'token': token})
          .enableReconnection()
          .enableAutoConnect()
          .build(),
    );

    _socket!.onConnect((_) {
      _socket!.emit("patient-join");
      print("✅ Socket connected");
    });

    _socket!.onConnectError((error) {
      print("❌ Socket connect error: $error");
    });

    _socket!.onDisconnect((_) {
      print("🟥 Socket disconnected");
    });
  }

  void on(String event, void Function(Map<String, dynamic>) handler) {
    if (_socket == null) return;

    wrapper(dynamic data) {
      if (data is Map) {
        handler(Map<String, dynamic>.from(data));
      }
    }

    _handlers.putIfAbsent(event, () => {})[handler] = wrapper;
    _socket!.on(event, wrapper);
  }

  void off(String event, [void Function(Map<String, dynamic>)? handler]) {
    final registered = _handlers[event];
    if (_socket == null || registered == null) return;

    if (handler != null) {
      final wrapper = registered.remove(handler);
      if (wrapper != null) {
        _socket!.off(event, wrapper);
      }
      return;
    }

    for (final wrapper in registered.values) {
      _socket!.off(event, wrapper);
    }

    _handlers.remove(event);
  }

  void joinDoctor(String doctorId) {
    _socket?.emit("joinDoctor", doctorId);
  }

  void connectDoctor({
    required String baseUrl,
    required String token,
    required String doctorId,
    required Function(Map<String, dynamic>) onQueueUpdate,
    required Function(Map<String, dynamic>) onPaused,
    required Function(Map<String, dynamic>) onResumed,
    required Function(Map<String, dynamic>) onStopped,
  }) {
    connect(token);
    joinDoctor(doctorId);
    on("queueUpdated", onQueueUpdate);
    on("opdPaused", onPaused);
    on("opdResumed", onResumed);
    on("opdStopped", onStopped);
  }

  void connectPatient({
    required String baseUrl,
    required String token,
    required String patientId,
    required Function(Map<String, dynamic>) onQueueUpdate,
    required Function(Map<String, dynamic>) onPaused,
    required Function(Map<String, dynamic>) onResumed,
    required Function(Map<String, dynamic>) onStopped,
    required Function(Map<String, dynamic>) onIncomingCall,
  }) {
    connect(token);
    _socket?.emit("patient-join", {"patientId": patientId});
    on("queueUpdated", onQueueUpdate);
    on("opdPaused", onPaused);
    on("opdResumed", onResumed);
    on("opdStopped", onStopped);
    on("incoming-call", onIncomingCall);
  }

  void disconnect() {
    _handlers.clear();
    _socket?.disconnect();
    _socket?.dispose();
    _socket = null;
    _token = null;
  }
}
