const { ChatRoomService } = require("../src/chatroomService");

describe("ChatRoomService - Integracinis testas (turinio publikavimas, valdikliai ir migracija)", () => {
  test("Pilnas administratoriaus ir lankytojo scenarijus su duomenų migracijos žurnalu", () => {
    const service = new ChatRoomService();

    // 1. Administratorius prisijungia
    expect(service.login("admin", "admin123").ok).toBe(true);

    // 2. Sukuriama kategorija ir žyma
    const catRes = service.addCategory("Saugumas ir CI");
    const tagRes = service.addTag("github-actions");
    expect(catRes.ok).toBe(true);
    expect(tagRes.ok).toBe(true);

    // 3. Publikuojamas pokalbių kambarys
    const postRes = service.publishPost({
      title: "Automatizuotas testavimas",
      content: "Testuojame Unit ir integracinius testus per GitHub Actions.",
      categoryId: catRes.data.id,
      tagIds: [tagRes.data.id],
      status: "publish"
    });
    expect(postRes.ok).toBe(true);

    // 4. Konfigūruojami valdikliai
    service.setWidgetEnabled("links", false);
    const activeWidgets = service.getEnabledWidgets();
    expect(activeWidgets.some((w) => w.key === "links")).toBe(false);
    expect(activeWidgets.some((w) => w.key === "search")).toBe(true);

    // 5. Lankytojas randa kambarį ir išsiunčia komentarą
    const rooms = service.getPublishedPosts({ query: "Automatizuotas testavimas" });
    expect(rooms.length).toBe(1);

    const commentRes = service.addComment(
      rooms[0].id,
      "Lukas Gasiulis",
      "Integracinis testas sėkmingai įvykdytas."
    );
    expect(commentRes.ok).toBe(true);

    // 6. Patikrinama, kad migracijos žurnale yra tiek IN, tiek OUT įrašai
    const inCount = service.migrationLog.filter((m) => m.direction === "IN").length;
    const outCount = service.migrationLog.filter((m) => m.direction === "OUT").length;
    expect(inCount).toBeGreaterThanOrEqual(4);
    expect(outCount).toBeGreaterThanOrEqual(2);
  });
});
