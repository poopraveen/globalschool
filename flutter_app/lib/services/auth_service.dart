import 'dart:convert';
import 'package:dio/dio.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import '../models/user_model.dart';
import 'api_service.dart';

const _tokenKey = 'auth_token';
const _userKey = 'auth_user';

class AuthService {
  static final AuthService _instance = AuthService._();
  factory AuthService() => _instance;

  final ApiService _api = ApiService();
  final FlutterSecureStorage _storage = const FlutterSecureStorage();

  AuthService._();

  Future<String?> getToken() async {
    try {
      return await _storage.read(key: _tokenKey);
    } catch (_) {
      return null;
    }
  }

  Future<void> _saveToken(String token) async {
    await _storage.write(key: _tokenKey, value: token);
  }

  Future<void> _saveUser(Map<String, dynamic> user) async {
    await _storage.write(key: _userKey, value: jsonEncode(user));
  }

  Future<UserModel?> getStoredUser() async {
    try {
      final raw = await _storage.read(key: _userKey);
      if (raw == null) return null;
      final map = jsonDecode(raw) as Map<String, dynamic>;
      return UserModel.fromJson(map);
    } catch (_) {
      return null;
    }
  }

  Future<void> clearAuth() async {
    await _storage.delete(key: _tokenKey);
    await _storage.delete(key: _userKey);
  }

  Future<UserModel> signup({
    required String email,
    required String password,
    required String role,
    required String name,
  }) async {
    final res = await _api.post<Map<String, dynamic>>('/auth/signup', data: {
      'email': email,
      'password': password,
      'role': role,
      'name': name,
    });
    if (res.data == null) throw Exception('Invalid response');
    final token = res.data!['token'] as String?;
    final userMap = res.data!['user'] as Map<String, dynamic>?;
    if (token == null || userMap == null) throw Exception('Missing token or user');
    await _saveToken(token);
    await _saveUser(userMap);
    return UserModel.fromJson(userMap);
  }

  Future<UserModel> login({required String email, required String password}) async {
    final res = await _api.post<Map<String, dynamic>>('/auth/login', data: {
      'email': email,
      'password': password,
    });
    if (res.data == null) throw Exception('Invalid response');
    final token = res.data!['token'] as String?;
    final userMap = res.data!['user'] as Map<String, dynamic>?;
    if (token == null || userMap == null) throw Exception('Missing token or user');
    await _saveToken(token);
    await _saveUser(userMap);
    return UserModel.fromJson(userMap);
  }

  Future<UserModel?> fetchMe() async {
    try {
      final res = await _api.get<Map<String, dynamic>>('/auth/me');
      if (res.data == null) return null;
      final user = UserModel.fromJson(res.data!);
      await _saveUser(res.data!);
      return user;
    } on DioException catch (e) {
      if (e.response?.statusCode == 401) await clearAuth();
      return null;
    }
  }
}
