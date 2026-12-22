CREATE TABLE projects(id INTEGER PRIMARY KEY, name TEXT, brief TEXT);
CREATE TABLE members(token TEXT PRIMARY KEY, project INTEGER, name TEXT, role TEXT);
CREATE TABLE messages(id INTEGER PRIMARY KEY, project INTEGER, author TEXT, body TEXT, at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE files(project INTEGER, name TEXT, content TEXT, author TEXT, version INTEGER, PRIMARY KEY(project,name));
