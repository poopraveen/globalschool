class StudentModel {
  final String id;
  final String name;
  final String className;
  final String? section;
  final DateTime? dob;
  final String? parentContact;
  final String? parentName;
  final String? email;
  final String? userId;

  StudentModel({
    required this.id,
    required this.name,
    required this.className,
    this.section,
    this.dob,
    this.parentContact,
    this.parentName,
    this.email,
    this.userId,
  });

  factory StudentModel.fromJson(Map<String, dynamic> json) {
    return StudentModel(
      id: json['_id'] as String,
      name: json['name'] as String,
      className: json['class'] as String,
      section: json['section'] as String?,
      dob: json['dob'] != null
          ? DateTime.tryParse(json['dob'].toString())
          : null,
      parentContact: json['parentContact'] as String?,
      parentName: json['parentName'] as String?,
      email: json['email'] as String?,
      userId: json['userId'] as String?,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'name': name,
      'class': className,
      if (section != null) 'section': section,
      if (dob != null) 'dob': dob?.toIso8601String(),
      if (parentContact != null) 'parentContact': parentContact,
      if (parentName != null) 'parentName': parentName,
      if (email != null) 'email': email,
      if (userId != null) 'userId': userId,
    };
  }
}
