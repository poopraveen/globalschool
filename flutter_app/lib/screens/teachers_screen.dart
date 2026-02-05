import 'package:flutter/material.dart';
import 'package:dio/dio.dart';
import '../models/teacher_model.dart';
import '../services/api_service.dart';

class TeachersScreen extends StatefulWidget {
  const TeachersScreen({super.key});
  static const path = '/teachers';

  @override
  State<TeachersScreen> createState() => _TeachersScreenState();
}

class _TeachersScreenState extends State<TeachersScreen> {
  final ApiService _api = ApiService();
  List<TeacherModel> _list = [];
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
      final res = await _api.get<List<dynamic>>('/teachers');
      final data = res.data ?? [];
      setState(() {
        _list = data
            .map((e) => TeacherModel.fromJson(e as Map<String, dynamic>))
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
        title: const Text('Teachers'),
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
                      Text(_error!,
                          style: TextStyle(
                              color: Theme.of(context).colorScheme.error)),
                      const SizedBox(height: 16),
                      FilledButton(
                          onPressed: _load, child: const Text('Retry')),
                    ],
                  ),
                )
              : _list.isEmpty
                  ? const Center(child: Text('No teachers yet'))
                  : ListView.builder(
                      padding: const EdgeInsets.all(16),
                      itemCount: _list.length,
                      itemBuilder: (_, i) {
                        final t = _list[i];
                        return Card(
                          margin: const EdgeInsets.only(bottom: 8),
                          child: ListTile(
                            title: Text(t.name),
                            subtitle: Text(
                              [
                                if (t.subjects.isNotEmpty)
                                  'Subjects: ${t.subjects.join(", ")}',
                                if (t.classes.isNotEmpty)
                                  'Classes: ${t.classes.join(", ")}',
                              ].join(' • '),
                            ),
                            trailing: const Icon(Icons.chevron_right),
                            onTap: () => _showDetail(t),
                          ),
                        );
                      },
                    ),
    );
  }

  void _showDetail(TeacherModel t) {
    showModalBottomSheet(
      context: context,
      builder: (ctx) => Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(t.name, style: Theme.of(ctx).textTheme.titleLarge),
            if (t.email != null) Text('Email: ${t.email}'),
            if (t.subjects.isNotEmpty)
              Text('Subjects: ${t.subjects.join(", ")}'),
            if (t.classes.isNotEmpty)
              Text('Classes: ${t.classes.join(", ")}'),
          ],
        ),
      ),
    );
  }
}
