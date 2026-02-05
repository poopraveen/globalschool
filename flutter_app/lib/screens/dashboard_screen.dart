import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:go_router/go_router.dart';
import '../providers/auth_provider.dart';
import 'students_screen.dart';
import 'teachers_screen.dart';

class DashboardScreen extends StatelessWidget {
  const DashboardScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final user = context.watch<AuthProvider>().user!;
    final isAdmin = user.isAdmin;
    final isTeacher = user.isTeacher;

    return Scaffold(
      appBar: AppBar(
        title: const Text('SBOA School'),
        actions: [
          IconButton(
            icon: const Icon(Icons.logout),
            onPressed: () async {
              await context.read<AuthProvider>().logout();
              if (context.mounted) context.go('/login');
            },
          ),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Welcome, ${user.name}',
                    style: Theme.of(context).textTheme.titleLarge,
                  ),
                  const SizedBox(height: 4),
                  Text(
                    '${user.email} • ${user.role}',
                    style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                          color: Theme.of(context).colorScheme.onSurfaceVariant,
                        ),
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 24),
          Text(
            'Quick actions',
            style: Theme.of(context).textTheme.titleMedium,
          ),
          const SizedBox(height: 12),
          if (isAdmin || isTeacher) ...[
            ListTile(
              leading: const Icon(Icons.school),
              title: const Text('Students'),
              subtitle: const Text('View and manage students'),
              onTap: () => context.push(StudentsScreen.path),
            ),
            ListTile(
              leading: const Icon(Icons.person),
              title: const Text('Teachers'),
              subtitle: const Text('View and manage teachers'),
              onTap: () => context.push(TeachersScreen.path),
            ),
          ],
          if (isAdmin) ...[
            ListTile(
              leading: const Icon(Icons.class_),
              title: const Text('Classes'),
              subtitle: const Text('Class & section management'),
              onTap: () => context.push('/classes'),
            ),
            ListTile(
              leading: const Icon(Icons.book),
              title: const Text('Subjects'),
              subtitle: const Text('Subject management'),
              onTap: () => context.push('/subjects'),
            ),
            ListTile(
              leading: const Icon(Icons.schedule),
              title: const Text('Timetable'),
              subtitle: const Text('Weekly schedule'),
              onTap: () => context.push('/timetable'),
            ),
            ListTile(
              leading: const Icon(Icons.calendar_today),
              title: const Text('Attendance'),
              subtitle: const Text('Mark and view attendance'),
              onTap: () => context.push('/attendance'),
            ),
            ListTile(
              leading: const Icon(Icons.grade),
              title: const Text('Grades'),
              subtitle: const Text('Upload grades & report cards'),
              onTap: () => context.push('/grades'),
            ),
            ListTile(
              leading: const Icon(Icons.assignment),
              title: const Text('Assignments'),
              subtitle: const Text('Assignments & submissions'),
              onTap: () => context.push('/assignments'),
            ),
            ListTile(
              leading: const Icon(Icons.payment),
              title: const Text('Fees'),
              subtitle: const Text('Fee management and invoices'),
              onTap: () => context.push('/fees'),
            ),
          ],
          if (isAdmin || isTeacher)
            ListTile(
              leading: const Icon(Icons.message),
              title: const Text('Messages'),
              subtitle: const Text('Parent–teacher messaging'),
              onTap: () => context.push('/messages'),
            ),
          ListTile(
            leading: const Icon(Icons.notifications_outlined),
            title: const Text('Notifications'),
            subtitle: const Text('View announcements'),
            onTap: () => context.push('/notifications'),
          ),
          if (!isAdmin && !isTeacher) ...[
            ListTile(
              leading: const Icon(Icons.info_outline),
              title: const Text('My profile'),
              subtitle: const Text('View your information'),
              onTap: () {},
            ),
            ListTile(
              leading: const Icon(Icons.message_outlined),
              title: const Text('Messages'),
              subtitle: const Text('Message teachers'),
              onTap: () => context.push('/messages'),
            ),
          ],
        ],
      ),
    );
  }
}
