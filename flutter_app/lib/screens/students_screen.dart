import 'package:flutter/material.dart';
import 'package:dio/dio.dart';
import '../models/student_model.dart';
import '../services/api_service.dart';

class StudentsScreen extends StatefulWidget {
  const StudentsScreen({super.key});
  static const path = '/students';

  @override
  State<StudentsScreen> createState() => _StudentsScreenState();
}

class _StudentsScreenState extends State<StudentsScreen> {
  final ApiService _api = ApiService();
  List<StudentModel> _list = [];
  bool _loading = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final res = await _api.get<List<dynamic>>('/students');
      final data = res.data ?? [];
      setState(() {
        _list = data
            .map((e) => StudentModel.fromJson(e as Map<String, dynamic>))
            .toList();
        _loading = false;
      });
    } on DioException catch (e) {
      setState(() {
        _error = e.response?.data?['message'] ?? e.message ?? 'Failed to load';
        _loading = false;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Students'),
        actions: [
          IconButton(icon: const Icon(Icons.refresh), onPressed: _load),
        ],
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : _error != null
              ? Center(
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Text(_error!, style: TextStyle(color: Theme.of(context).colorScheme.error)),
                      const SizedBox(height: 16),
                      FilledButton(onPressed: _load, child: const Text('Retry')),
                    ],
                  ),
                )
              : _list.isEmpty
                  ? const Center(child: Text('No students yet'))
                  : ListView.builder(
                      padding: const EdgeInsets.all(16),
                      itemCount: _list.length,
                      itemBuilder: (_, i) {
                        final s = _list[i];
                        return Card(
                          margin: const EdgeInsets.only(bottom: 8),
                          child: ListTile(
                            title: Text(s.name),
                            subtitle: Text('${s.className}${s.section != null ? ' • ${s.section}' : ''}'),
                            trailing: const Icon(Icons.chevron_right),
                            onTap: () => _showDetail(s),
                          ),
                        );
                      },
                    ),
    );
  }

  void _showDetail(StudentModel s) {
    showModalBottomSheet(
      context: context,
      builder: (ctx) => Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(s.name, style: Theme.of(ctx).textTheme.titleLarge),
            const SizedBox(height: 8),
            Text('Class: ${s.className}'),
            if (s.section != null) Text('Section: ${s.section}'),
            if (s.parentContact != null) Text('Parent: ${s.parentContact}'),
            if (s.parentName != null) Text('Parent name: ${s.parentName}'),
          ],
        ),
      ),
    );
  }
}
