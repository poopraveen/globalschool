class TeacherModel {
  final String id;
  final String name;
  final List<String> subjects;
  final List<String> classes;
  final String? email;
  final String? userId;

  TeacherModel({
    required this.id,
    required this.name,
    this.subjects = const [],
    this.classes = const [],
    this.email,
    this.userId,
  });

  factory TeacherModel.fromJson(Map<String, dynamic> json) {
    return TeacherModel(
      id: json['_id'] as String,
      name: json['name'] as String,
      subjects: (json['subjects'] as List<dynamic>?)
              ?.map((e) => e.toString())
              .toList() ??
          [],
      classes: (json['classes'] as List<dynamic>?)
              ?.map((e) => e.toString())
              .toList() ??
          [],
      email: json['email'] as String?,
      userId: json['userId'] as String?,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'name': name,
      'subjects': subjects,
      'classes': classes,
      if (email != null) 'email': email,
      if (userId != null) 'userId': userId,
    };
  }
}
