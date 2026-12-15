(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.ChatRoomApp = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  class ChatRoomService {
    constructor() {
      this.isAuthenticated = false;
      this.categories = [
        { id: 1, name: "Bendri pokalbiai" },
        { id: 2, name: "Programavimas" },
        { id: 3, name: "Duomenų bazės" }
      ];//
      this.tags = [
        { id: 1, name: "#chat" },
        { id: 2, name: "#javascript" },
        { id: 3, name: "#mysql" }
      ];
      this.posts = [
        {
          id: 1,
          title: "Pagrindinis pokalbių kambarys",
          content: "Sveiki atvykę į bendrą diskusijų kambarį. Čia galite aptarti aktualias temas ir dalintis idėjomis.",
          categoryId: 1,
          tagIds: [1],
          author: "admin",
          status: "publish",
          createdAt: "2026-12-13 10:00"
        },
        {
          id: 2,
          title: "JavaScript ir automatizuotas testavimas",
          content: "Aptariame Jest vienetų testus, ribines reikšmes (Edge Cases) ir GitHub Actions CI/CD automatizavimą.",
          categoryId: 2,
          tagIds: [2],
          author: "admin",
          status: "publish",
          createdAt: "2026-12-14 11:30"
        },
        {
          id: 3,
          title: "MySQL reliacinės duomenų bazės ir migracija",
          content: "Diskutuojame apie lentelių ryšius (1:N, N:M), pirminius bei išorinius raktus ir INSERT/SELECT užklausas.",
          categoryId: 3,
          tagIds: [3],
          author: "admin",
          status: "publish",
          createdAt: "2026-12-15 09:15"
        }
      ];
      this.comments = [
        {
          id: 1,
          postId: 1,
          userName: "Tomas",
          message: "Puikiai veikianti pokalbių kambario sistema!",
          createdAt: "2026-12-15 09:20"
        },
        {
          id: 2,
          postId: 2,
          userName: "Lukas",
          message: "Visi 24 Unit testai ir CI/CD pipeline veikia sėkmingai.",
          createdAt: "2026-12-15 09:45"
        }
      ];
      this.widgets = {
        search: { key: "search", label: "Search (Paieška)", enabled: true },
        categories: { key: "categories", label: "Categories (Kategorijos)", enabled: true },
        tags: { key: "tags", label: "Tags (Žymos)", enabled: true },
        comments: { key: "comments", label: "Comments (Naujausi komentarai)", enabled: true },
        links: { key: "links", label: "Links (Naudingos nuorodos)", enabled: true }
      };
      this.links = [
        { title: "MySQL 8.0 Dokumentacija", url: "https://dev.mysql.com/doc/" },
        { title: "Jest Testavimo Karkasas", url: "https://jestjs.io/" },
        { title: "GitHub Actions CI/CD", url: "https://docs.github.com/en/actions" }
      ];
      this.migrationLog = [
        {
          direction: "OUT",
          sql: "SELECT p.*, c.name AS category_name FROM posts p LEFT JOIN categories c ON p.category_id = c.id WHERE p.status = 'publish';",
          timestamp: new Date().toISOString()
        }
      ];
    }

    login(username, password) {
      if (!username || !password) {
        return { ok: false, error: "Privaloma įvesti naudotojo vardą ir slaptažodį." };
      }
      if (username.trim() === "admin" && password === "admin123") {
        this.isAuthenticated = true;
        this.recordMigration("IN", "SELECT id, role FROM users WHERE username = 'admin';");
        return { ok: true, user: "admin" };
      }
      return { ok: false, error: "Neteisingi prisijungimo duomenys." };
    }

    logout() {
      this.isAuthenticated = false;
      return { ok: true };
    }

    recordMigration(direction, sql) {
      if (direction !== "IN" && direction !== "OUT") {
        throw new Error("Neteisinga migracijos kryptis.");
      }
      const entry = {
        direction,
        sql,
        timestamp: new Date().toISOString()
      };
      this.migrationLog.push(entry);
      return entry;
    }

    addCategory(name) {
      if (!name || typeof name !== "string" || !name.trim()) {
        return { ok: false, error: "Kategorijos pavadinimas negali būti tuščias." };
      }
      const clean = name.trim();
      const exists = this.categories.some(
        (c) => c.name.toLowerCase() === clean.toLowerCase()
      );
      if (exists) {
        return { ok: false, error: "Tokia kategorija jau egzistuoja." };
      }
      const nextId =
        this.categories.length > 0
          ? Math.max(...this.categories.map((c) => c.id)) + 1
          : 1;
      const category = { id: nextId, name: clean };
      this.categories.push(category);
      this.recordMigration(
        "IN",
        `INSERT INTO categories (name) VALUES ('${clean.replace(/'/g, "''")}');`
      );
      return { ok: true, data: category };
    }

    addTag(name) {
      if (!name || typeof name !== "string" || !name.trim()) {
        return { ok: false, error: "Žymos pavadinimas negali būti tuščias." };
      }
      let clean = name.trim();
      if (!clean.startsWith("#")) {
        clean = `#${clean}`;
      }
      const exists = this.tags.some(
        (t) => t.name.toLowerCase() === clean.toLowerCase()
      );
      if (exists) {
        return { ok: false, error: "Tokia žyma jau egzistuoja." };
      }
      const nextId =
        this.tags.length > 0 ? Math.max(...this.tags.map((t) => t.id)) + 1 : 1;
      const tag = { id: nextId, name: clean };
      this.tags.push(tag);
      this.recordMigration(
        "IN",
        `INSERT INTO tags (name) VALUES ('${clean.replace(/'/g, "''")}');`
      );
      return { ok: true, data: tag };
    }

    publishPost({ title, content, categoryId, tagIds = [], status = "publish" }) {
      if (!title || !title.trim() || !content || !content.trim()) {
        return { ok: false, error: "Įrašo pavadinimas ir turinys yra privalomi." };
      }
      const validStatus = status === "draft" ? "draft" : "publish";
      const resolvedCategoryId =
        categoryId && this.categories.some((c) => c.id === categoryId)
          ? categoryId
          : null;
      const validTagIds = Array.isArray(tagIds)
        ? tagIds.filter((id) => this.tags.some((t) => t.id === id))
        : [];

      const nextId =
        this.posts.length > 0 ? Math.max(...this.posts.map((p) => p.id)) + 1 : 1;
      const post = {
        id: nextId,
        title: title.trim(),
        content: content.trim(),
        categoryId: resolvedCategoryId,
        tagIds: validTagIds,
        author: "admin",
        status: validStatus,
        createdAt: new Date().toISOString().slice(0, 16).replace("T", " ")
      };
      this.posts.push(post);
      this.recordMigration(
        "IN",
        `INSERT INTO posts (title, content, category_id, author, status) VALUES ('${post.title.replace(/'/g, "''")}', '${post.content.replace(/'/g, "''")}', ${resolvedCategoryId ?? "NULL"}, 'admin', '${validStatus}');`
      );
      return { ok: true, data: post };
    }

    deletePost(postId) {
      const idx = this.posts.findIndex((p) => p.id === postId);
      if (idx === -1) {
        return { ok: false, error: "Įrašas nerastas." };
      }
      const [removed] = this.posts.splice(idx, 1);
      this.comments = this.comments.filter((c) => c.postId !== postId);
      this.recordMigration("IN", `DELETE FROM posts WHERE id = ${postId};`);
      return { ok: true, data: removed };
    }

    setWidgetEnabled(widgetKey, enabled) {
      const widget = this.widgets[widgetKey];
      if (!widget) {
        return { ok: false, error: "Valdiklis nerastas." };
      }
      widget.enabled = Boolean(enabled);
      this.recordMigration(
        "IN",
        `UPDATE widgets SET is_enabled = ${widget.enabled ? 1 : 0} WHERE widget_key = '${widgetKey}';`
      );
      return { ok: true, data: widget };
    }

    getEnabledWidgets() {
      this.recordMigration(
        "OUT",
        "SELECT widget_key, label, is_enabled FROM widgets WHERE is_enabled = 1;"
      );
      return Object.values(this.widgets).filter((w) => w.enabled);
    }

    addComment(postId, userName, message) {
      const post = this.posts.find((p) => p.id === postId && p.status === "publish");
      if (!post) {
        return { ok: false, error: "Pokalbių kambarys nerastas arba nepublikuotas." };
      }
      if (!userName || !userName.trim() || !message || !message.trim()) {
        return { ok: false, error: "Vartotojo vardas ir žinutė yra privalomi." };
      }
      const nextId =
        this.comments.length > 0
          ? Math.max(...this.comments.map((c) => c.id)) + 1
          : 1;
      const comment = {
        id: nextId,
        postId,
        userName: userName.trim(),
        message: message.trim(),
        createdAt: new Date().toISOString().slice(0, 16).replace("T", " ")
      };
      this.comments.push(comment);
      this.recordMigration(
        "IN",
        `INSERT INTO comments (post_id, user_name, message) VALUES (${postId}, '${comment.userName.replace(/'/g, "''")}', '${comment.message.replace(/'/g, "''")}');`
      );
      return { ok: true, data: comment };
    }

    getPublishedPosts({ categoryId = null, tagId = null, query = "" } = {}) {
      this.recordMigration(
        "OUT",
        "SELECT p.*, c.name AS category_name FROM posts p LEFT JOIN categories c ON p.category_id = c.id WHERE p.status = 'publish';"
      );
      const normalizedQuery = (query || "").trim().toLowerCase();

      return this.posts
        .filter((p) => p.status === "publish")
        .filter((p) => (categoryId ? p.categoryId === categoryId : true))
        .filter((p) => (tagId ? p.tagIds.includes(tagId) : true))
        .filter((p) => {
          if (!normalizedQuery) return true;
          return (
            p.title.toLowerCase().includes(normalizedQuery) ||
            p.content.toLowerCase().includes(normalizedQuery)
          );
        });
    }
  }

  return { ChatRoomService };
});
