const { ChatRoomService } = require("../src/chatroomService");

describe("ChatRoomService - Unit testai (Happy Path, Edge Cases, Negative)", () => {
  let service;

  beforeEach(() => {
    service = new ChatRoomService();
  });

  // 1. Autentifikacija
  test("1. Sėkmingas administratoriaus prisijungimas (Happy Path)", () => {
    const res = service.login("admin", "admin123");
    expect(res.ok).toBe(true);
    expect(service.isAuthenticated).toBe(true);
  });

  test("2. Prisijungimas su tarpais aplink naudotojo vardą (Edge Case)", () => {
    const res = service.login("  admin  ", "admin123");
    expect(res.ok).toBe(true);
    expect(service.isAuthenticated).toBe(true);
  });

  test("3. Nesėkmingas prisijungimas su neteisingu slaptažodžiu (Negative)", () => {
    const res = service.login("admin", "blogas");
    expect(res.ok).toBe(false);
    expect(service.isAuthenticated).toBe(false);
  });

  test("4. Prisijungimas su tuščiais laukais (Negative)", () => {
    const res = service.login("", "");
    expect(res.ok).toBe(false);
  });

  test("5. Atsijungimas pakeičia autentifikacijos būseną į false", () => {
    service.login("admin", "admin123");
    service.logout();
    expect(service.isAuthenticated).toBe(false);
  });

  // 2. Kategorijos
  test("6. Naujos kategorijos pridėjimas ir INSERT migracijos įrašas (Happy Path)", () => {
    const res = service.addCategory("Testavimas");
    expect(res.ok).toBe(true);
    expect(res.data.name).toBe("Testavimas");
    expect(service.migrationLog.some((m) => m.sql.includes("INSERT INTO categories"))).toBe(true);
  });

  test("7. Dubliuotos kategorijos atmetimas nepaisant raidžių registro (Negative)", () => {
    const res = service.addCategory("programavimas");
    expect(res.ok).toBe(false);
  });

  test("8. Tuščios kategorijos atmetimas (Negative)", () => {
    const res = service.addCategory("   ");
    expect(res.ok).toBe(false);
  });

  // 3. Žymos
  test("9. Naujos žymos pridėjimas kai ji prasideda # (Happy Path)", () => {
    const res = service.addTag("#ci-cd");
    expect(res.ok).toBe(true);
    expect(res.data.name).toBe("#ci-cd");
  });

  test("10. Žymos pridėjimas be # automatiškai prideda # (Edge Case)", () => {
    const res = service.addTag("jest");
    expect(res.ok).toBe(true);
    expect(res.data.name).toBe("#jest");
  });

  test("11. Dubliuotos žymos atmetimas (Negative)", () => {
    const res = service.addTag("#mysql");
    expect(res.ok).toBe(false);
  });

  test("12. Tuščios žymos atmetimas (Negative)", () => {
    const res = service.addTag("");
    expect(res.ok).toBe(false);
  });

  // 4. Įrašų publikavimas ir šalinimas
  test("13. Naujo pokalbių kambario publikavimas (Happy Path)", () => {
    const res = service.publishPost({
      title: "CI/CD diskusija",
      content: "Aptariame GitHub Actions testus.",
      categoryId: 2,
      tagIds: [2, 3],
      status: "publish"
    });
    expect(res.ok).toBe(true);
    expect(res.data.status).toBe("publish");
  });

  test("14. Įrašas su neegzistuojančia kategorija išsaugo categoryId kaip null (Edge Case)", () => {
    const res = service.publishPost({
      title: "Kambarys be kategorijos",
      content: "Turinys be kategorijos.",
      categoryId: 999
    });
    expect(res.ok).toBe(true);
    expect(res.data.categoryId).toBeNull();
  });

  test("15. Juodraštis (draft) nerodomas tarp publikuotų įrašų (Edge Case)", () => {
    service.publishPost({
      title: "Juodraštis",
      content: "Dar nepublikuota tema.",
      categoryId: 1,
      status: "draft"
    });
    const published = service.getPublishedPosts();
    expect(published.some((p) => p.title === "Juodraštis")).toBe(false);
  });

  test("16. Įrašas be pavadinimo ar turinio atmetamas (Negative)", () => {
    const res = service.publishPost({ title: "", content: "Tekstas" });
    expect(res.ok).toBe(false);
  });

  test("17. Esamo įrašo pašalinimas (Happy Path)", () => {
    const initialCount = service.posts.length;
    const res = service.deletePost(1);
    expect(res.ok).toBe(true);
    expect(service.posts.length).toBe(initialCount - 1);
  });

  test("18. Neegzistuojančio įrašo šalinimas grąžina klaidą (Negative)", () => {
    const res = service.deletePost(404);
    expect(res.ok).toBe(false);
  });

  // 5. Valdikliai
  test("19. Valdiklio išjungimas ir įjungimas atnaujina būseną bei generuoja UPDATE", () => {
    const off = service.setWidgetEnabled("search", false);
    expect(off.ok).toBe(true);
    expect(off.data.enabled).toBe(false);
    expect(service.getEnabledWidgets().some((w) => w.key === "search")).toBe(false);

    const on = service.setWidgetEnabled("search", true);
    expect(on.ok).toBe(true);
    expect(on.data.enabled).toBe(true);
  });

  test("20. Neegzistuojančio valdiklio keitimas grąžina klaidą (Negative)", () => {
    const res = service.setWidgetEnabled("unknown_widget", true);
    expect(res.ok).toBe(false);
  });

  // 6. Komentarai ir filtravimas
  test("21. Naujo komentaro pridėjimas prie publikuoto kambario (Happy Path)", () => {
    const res = service.addComment(1, "Lukas", "Puikiai veikia!");
    expect(res.ok).toBe(true);
    expect(res.data.userName).toBe("Lukas");
  });

  test("22. Komentaras negali būti pridėtas su tuščia žinute (Negative)", () => {
    const res = service.addComment(1, "Lukas", "   ");
    expect(res.ok).toBe(false);
  });

  test("23. Paieška ir filtravimas pagal kategoriją bei žymą", () => {
    service.publishPost({
      title: "MySQL optimizavimas",
      content: "Indeksai ir JOIN užklausos",
      categoryId: 3,
      tagIds: [3],
      status: "publish"
    });
    const filtered = service.getPublishedPosts({
      categoryId: 3,
      tagId: 3,
      query: "optimizavimas"
    });
    expect(filtered.length).toBe(1);
    expect(filtered[0].title).toBe("MySQL optimizavimas");
  });

  test("24. Neteisinga migracijos kryptis išmeta klaidą (Edge/Negative)", () => {
    expect(() => service.recordMigration("INVALID", "SELECT 1;")).toThrow();
  });
});
