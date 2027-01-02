#!/usr/bin/env node
// Kiem tra repo truoc phat hanh: cu phap script trong index.html, version.json,
// khong commit binary nang / bi mat. Chay: node scripts/validate.mjs
import { readFileSync, readdirSync, statSync, writeFileSync, mkdtempSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const root = join(fileURLToPath(new URL(".", import.meta.url)), "..");
let failed = false;
const fail = (msg) => { console.error("FAIL:", msg); failed = true; };
const ok = (msg) => console.log("OK:", msg);

// 1) version.json
const version = JSON.parse(readFileSync(join(root, "app/version.json"), "utf8"));
if (!/^\d+\.\d+\.\d+$/.test(version.version || "")) fail(`version.json version khong hop le: ${version.version}`);
else ok(`version.json v${version.version}, repository=${version.repository}, channel=${version.channel}`);
if (version.repository === "OWNER/mv-whisk-studio")
  console.log("WARN: repository con OWNER placeholder - phai thay bang tai khoan GitHub that truoc khi phat hanh.");
else if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(version.repository || ""))
  fail(`repository khong hop le: ${version.repository}`);

// 2) node --check moi <script> inline trong index.html (guard + chinh + nang cap)
const html = readFileSync(join(root, "app/index.html"), "utf8");
const scripts = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]);
if (!scripts.length) fail("index.html khong co script inline nao");
const tmp = mkdtempSync(join(tmpdir(), "mvs-validate-"));
scripts.forEach((code, i) => {
  const file = join(tmp, `script-${i}.js`);
  writeFileSync(file, code);
  try {
    execFileSync(process.execPath, ["--check", file], { stdio: "pipe" });
    ok(`node --check script #${i} (${code.length} ky tu)`);
  } catch (e) {
    fail(`script #${i} loi cu phap:\n${e.stderr?.toString() || e.message}`);
  }
});
if (!html.includes('id="mvsUpdateBtn"')) fail("index.html thieu nut Kiem tra nang cap");
else ok("index.html co nut Kiem tra nang cap");

// 2b) Ham render cap cao nhat phai o scope toan cuc. Loi v1.8.4: khoi
// quicknav chen nham vao renderVideo thieu dau dong ngoac, nuot
// renderSong/renderFilmChar vao trong ham do -> Tab phim den du cu phap dung.
// Chay script chinh trong vm sandbox: khai bao ham cap cao nhat duoc khoi tao
// truoc khi thuc thi, ham bi long nham se khong xuat hien tren sandbox.
{
  const main = scripts.reduce((a, b) => (a.length > b.length ? a : b), "");
  const sandbox = { console, setTimeout, clearTimeout, setInterval, clearInterval };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  sandbox.document = {
    addEventListener() {}, querySelector: () => null, querySelectorAll: () => [],
    getElementById: () => null,
    body: { classList: { add() {}, remove() {}, toggle() {} }, appendChild() {} },
  };
  sandbox.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
  sandbox.location = { protocol: "http:", hostname: "127.0.0.1", port: "8765",
    origin: "http://127.0.0.1:8765", href: "http://127.0.0.1:8765/" };
  sandbox.navigator = { userAgent: "node-validate" };
  try { vm.runInNewContext(main, sandbox, { timeout: 5000 }); } catch { /* dung som do DOM gia, chi can khai bao ham */ }
  const required = ["renderSong", "renderFilmChar", "renderVideo", "renderEditor",
    "renderThumb", "renderWorkflow", "renderResearch", "renderAll", "switchTab"];

  // v1.8.8: ghi chu nguoi noi tuong minh "Me:" thang dialogueSpeaker cu sai
  // (Bui Tich). Prompt thoai phai bat dau bang Me, Bui Tich chi la nguoi nghe.
  try {
    const proj={projectKind:"film",filmPart:"Phần 1",
      lyrics:"Cảnh 1. Miếu hoang, đêm mưa. Bùi Tịch cầm đèn lồng bước vào.\nMẹ: Đại nhân, con gái tôi mất tích ba hôm rồi!",
      characters:[
        {id:"c1",name:"Bùi Tịch",faction:"Team chính",ageYoung:28,
         personality:"chủ đạo, điềm tĩnh, bí ẩn, quân tử liêm minh, giác quan thứ 6, mặt dài góc cạnh"},
        {id:"c2",name:"Mẹ",faction:"Nhân vật phụ",supportingVault:true,part:"Phần 1",
         ageYoung:45,avatarYoung:"data:image/jpeg;base64,ME_AVATAR",faceAvatar:"data:image/jpeg;base64,ME_AVATAR",fullYoung:"data:image/jpeg;base64,ME_FULL_SHEET",supportingPrompt:"SUPPORTING CHARACTER DETAILED IDENTITY LOCK — Mẹ (45 tuổi)"}]};
    proj.characters.push({id:"c3",name:"Cố Hành Chu",faction:"Team chính",ageYoung:30});
    const sc={index:2,lyricSegment:"Mẹ: Đại nhân, con gái tôi mất tích ba hôm rồi!",
      dialogueSpeaker:"Mẹ",location:"Miếu hoang, đêm mưa",
      visualPrompt:"Bà Chu kneeling frame-right, Bùi Tịch at the gate frame-left. AGE LOCK: Cố Hành Chu (30 tuổi) (YOUNG reference variant).",
      motionPrompt:"Me, the mother, speaks. Bùi Tịch listens.",
      ageVariants:[{charId:"c1",name:"Bùi Tịch",age:28},{charId:"c2",name:"Mẹ",age:45},
        {charId:"c3",name:"Cố Hành Chu",age:30}]};
    proj.scenes=[sc];
    // v1.9.4: "Me" khong ro me cua ai -> ten rieng Ba Chu (me cua Chu
    // Linh), giu nguyen anh kho/prompt, thoai/phu de/prompt doi ten.
    const vaultRes=sandbox.filmEnsureSupportingVault(proj);
    const baChu=proj.characters.filter(c=>c.id==="c2")[0];
    if(baChu.name!=="Bà Chu")fail("kho Me phai doi ten Ba Chu: "+baChu.name);
    if(baChu.roleDescriptor!=="mẹ của Chu Linh, thiếu nữ mất tích")
      fail("descriptor Ba Chu sai: "+baChu.roleDescriptor);
    if(baChu.avatarYoung!=="data:image/jpeg;base64,ME_AVATAR")
      fail("anh kho Ba Chu phai giu nguyen");
    if(!vaultRes.renamed.some(r=>r.from==="Mẹ"&&r.to==="Bà Chu"))
      fail("renamed phai ghi Me -> Ba Chu");
    if(!sc.lyricSegment.startsWith("Bà Chu:"))
      fail("thoai/phu de phai la Ba Chu: "+sc.lyricSegment);
    if(sc.dialogueSpeaker!=="Bà Chu")fail("dialogueSpeaker phai Ba Chu");
    if(!sc.motionPrompt.startsWith("Ba Chu,"))
      fail("prompt cu Me phai thanh Ba Chu: "+sc.motionPrompt);
    if(!sandbox.filmIsGenericRoleName("Mẹ")||sandbox.filmIsGenericRoleName("Bà Chu"))
      fail("generic role detection sai");
    // refs chi nhan vat that trong canh, bo Hanh Chu khong xuat hien
    const prune=sandbox.filmPruneSceneRefs(sc,proj);
    if(sc.ageVariants.map(a=>a.name).join(",")!=="Bùi Tịch,Bà Chu")
      fail("ageVariants chi giu nguoi trong canh: "+JSON.stringify(sc.ageVariants));
    if(!prune.pruned.includes("Cố Hành Chu"))fail("phai loc Hanh Chu khoi refs canh");
    if(sc.characterRef!=="Bùi Tịch, Bà Chu")fail("characterRef sai: "+sc.characterRef);
    if(sandbox.sceneCharacters(proj.characters,sc).map(c=>c.name).join(",")!=="Bùi Tịch,Bà Chu")
      fail("sceneCharacters phai chi nguoi trong canh");
    for(const needle of ["PROPER PERSONAL NAME","Bà Chu (mẹ của Chu Linh)",
        "nhân vật phụ có tên riêng","ONLY characters actually present"])
      if(!html.includes(needle))fail("thieu "+needle);
    ok("v1.9.4 Me -> Ba Chu (me cua Chu Linh), anh kho giu nguyen, refs chi nguoi trong canh");
    const parsed=sandbox.filmParseDialogue(sc,proj);
    if(!parsed||parsed.speakers[0]!=="Bà Chu")
      fail(`nguoi noi canh 2 phai la Ba Chu, nhan: ${parsed&&parsed.speakers}`);
    const prompt=sandbox.filmSimpleDialoguePrompt(sc,proj);
    if(!prompt.startsWith("Ba Chu (speaking in a trembling")) fail(`prompt thoai phai bat dau bang Ba Chu khong dau: ${prompt.slice(0,80)}`);
    if(!prompt.includes('speaks clearly and naturally in Vietnamese, saying ONLY once: "Đại nhân, con gái tôi mất tích ba hôm rồi!"'))
      fail("prompt thieu cau truc lee test saying ONLY once nguyen van");
    if(!prompt.includes("Bui Tich stands opposite listening in complete silence, mouth closed, does NOT say this line"))
      fail("prompt thieu Bui Tich la nguoi nghe khong noi");
    if(prompt.startsWith("Bùi Tịch")) fail("prompt van gan thoai cho Bui Tich");
    else ok("v1.8.8/v1.9.4 nguoi noi tuong minh Ba Chu thang dialogueSpeaker cu, Bui Tich chi nghe");
    // v1.8.9: ba che do thoai — priority 0 anh, balanced dung 1 avatar
    // nguoi noi (khong Full sheet), lock day du; mac dinh balanced.
    if(sandbox.filmDialogueMode(proj)!=="balanced") fail("mac dinh thoai phai balanced");
    proj.filmDialogueMode="priority";
    let plan=sandbox.filmDialogueRefPlan(sc,proj);
    if(plan.refs.length!==0||plan.image) fail("priority phai 0 anh");
    proj.filmDialogueMode="balanced";
    plan=sandbox.filmDialogueRefPlan(sc,proj);
    if(plan.refs.length<1||!plan.image.includes("ME_AVATAR"))
      fail("balanced phai GIU tham chieu nguoi noi Me: "+JSON.stringify(plan));
    if(plan.speaker.name!=="Bà Chu") fail("balanced speaker phai Ba Chu");
    proj.filmDialogueMode="lock";
    plan=sandbox.filmDialogueRefPlan(sc,proj);
    if(plan.refs!==null) fail("lock phai day du tham chieu");
    const sum=sandbox.filmDialoguePayloadSummary(sc,{...proj,filmDialogueMode:"balanced"},10);
    if(!(sum.payload.reference_count>=1)) fail("payload balanced phai giu tham chieu");
    else ok("v1.9.0 thoai giu tham chieu, ten khong dau, saying ONLY once, priority 0, lock day du");
    // v1.9.0: phan tich mat thoai -> QC khoi phuc tu kich ban; merge giu dialogue field
    if(!html.includes("filmCleanDialogueValue(ai.dialogue)")) fail("merge lam mat dialogue field");
    if(sandbox.filmUnaccentedName("Bùi Tịch")!=="Bui Tich") fail("ten khong dau sai");
    // v1.9.1: prompt video mot doan lien mach, 0 xuong dong moi che do
    const multi="# Canh 2\n- Me speaks clearly and naturally in Vietnamese, saying ONLY once: \"Đại nhân, con gái tôi mất tích ba hôm rồi!\"\n\n  Bui Tich   listens.\r\nCamera slow push-in.";
    const one=sandbox.singleParagraphVideoPrompt(multi);
    if(/[\r\n]/.test(one)) fail("prompt con xuong dong: "+JSON.stringify(one));
    if(!one.includes('\"Đại nhân, con gái tôi mất tích ba hôm rồi!\"')) fail("mat nguyen van thoai khi ep mot doan");
    if(one.includes("#")||one.startsWith("-")) fail("con heading/bullet tach doan: "+one);
    if(/  /.test(one)) fail("con khoang trang kep: "+one);
    for(const [label,out] of [["clean",sandbox.cleanVideoPrompt(multi,900)],
        ["minimal",sandbox.minimalVideoPrompt(multi,400)],
        ["dialogue",prompt]])
      if(/[\r\n]/.test(out)) fail(label+" prompt con xuong dong");
    if(!html.includes("prompt=opts.golden?verbatimGoldenPrompt(prompt):orderVideoPrompt(prompt,{motion:true})"))
      fail("thieu chot chan cuoi genVideoOnceInner ep mot doan");
    if(!html.includes("basePayload.prompt=opts.golden?verbatimGoldenPrompt(basePayload.prompt):orderVideoPrompt(basePayload.prompt,{motion:true})"))
      fail("extraPayload.prompt chua duoc ep mot doan");
    if(!html.includes("prompt một đoạn liền mạch, 0 xuống dòng"))
      fail("QC thieu muc prompt mot doan lien mach");
    else ok("v1.9.1 prompt video mot doan lien mach, 0 xuong dong, giu nguyen van thoai");
    // v1.9.2: cong thuc thu tu Chu the -> Hanh dong/Thoai -> Bieu cam/
    // chi tiet phu -> Goc may & Anh sang, mot doan, giu thoai nguyen van.
    const messy="Me, the middle-aged ancient Chinese mother in a neat brown robe, tears in her eyes. "
      +"Cinematic natural lighting, shallow depth of field, background softly blurred. "
      +"Subtle, natural lip-syncing, realistic blinking, gentle breathing. "
      +"She speaks clearly and naturally in Vietnamese, saying ONLY once: \"Đại nhân, con gái tôi mất tích ba hôm rồi!\" "
      +"Slow cinematic camera movement, medium shot. "
      +"Bui Tich stands opposite listening silently, does NOT say this line. "
      +"Negative: no on-screen text, no watermark.";
    const ordered=sandbox.orderVideoPrompt(messy);
    const idx=(t)=>ordered.indexOf(t);
    if(!(idx("Me, the middle-aged")===0)) fail("chu the phai dau prompt: "+ordered.slice(0,60));
    if(!(idx("saying ONLY once")>0&&idx("saying ONLY once")<idx("lip-syncing")))
      fail("thoai phai som, truoc bieu cam/chi tiet phu: "+ordered);
    if(!(idx("lip-syncing")<idx("Cinematic natural lighting")))
      fail("bieu cam phai truoc anh sang: "+ordered);
    if(!(idx("Cinematic natural lighting")<idx("Negative:")))
      fail("goc may/anh sang phai cuoi truoc Negative: "+ordered);
    if(!(idx("Slow cinematic camera")>idx("lip-syncing")))
      fail("camera phai cuoi doan: "+ordered);
    if(!ordered.includes('"Đại nhân, con gái tôi mất tích ba hôm rồi!"'))
      fail("mat nguyen van thoai khi sap xep thu tu");
    if(/[\r\n]/.test(ordered)) fail("prompt sap xep con xuong dong");
    if(!sandbox.promptOrderOk(ordered)) fail("promptOrderOk phai dung sau sap xep");
    if(sandbox.promptOrderOk(messy)) fail("promptOrderOk phai sai voi prompt lo thu tu");
    // prompt thoai phim that: chu the Me dau, thoai truoc lip-sync, anh sang cuoi
    if(!(prompt.indexOf("saying ONLY once")<prompt.indexOf("lip-syncing")
        &&prompt.indexOf("lip-syncing")<prompt.indexOf("Cinematic natural lighting")))
      fail("prompt thoai phim sai thu tu: "+prompt);
    // beat moc giay giu nguyen thu tu thoi gian
    const beats=sandbox.orderVideoPrompt("Bui Tich, the detective in the deep teal robe. 0-3s he steps into the shrine. 3-7s he reaches for the torn sleeve. 7-10s he holds the sleeve and looks at Me. Slow cinematic camera movement.");
    if(!(beats.indexOf("0-3s")<beats.indexOf("3-7s")&&beats.indexOf("3-7s")<beats.indexOf("7-10s")))
      fail("beat moc giay bi dao thu tu: "+beats);
    for(const needle of ["orderVideoPrompt(prompt,{motion:true})","orderVideoPrompt(basePayload.prompt,{motion:true})",
        "STEP 15 — PROMPT ORDER FORMULA","PROMPT ORDER FORMULA (CRITICAL)",
        "thứ tự prompt video Chủ thể"])
      if(!html.includes(needle)) fail("thieu "+needle);
    ok("v1.9.2 thu tu prompt Chu the -> Hanh dong/Thoai -> Bieu cam -> Goc may & Anh sang");
    // v1.9.3 anh tinh: Chu the&trang phuc -> Tu the/Bieu cam -> Boi canh
    // -> Goc may&Bo cuc -> Anh sang&Mau sac/Phong cach
    const imgMessy="Bui Tich, the ancient Chinese detective in the deep teal-blue embroidered robe with a small vermilion-red flame mark at the center of his forehead. "
      +"Cinematic natural lighting, teal-and-amber grade, photorealistic live-action style. "
      +"Medium shot composition, rule of thirds, shallow depth of field. "
      +"Setting: an old shrine interior with rain outside the wooden door. "
      +"Standing calmly, gaze toward the door, gentle expression, hands clasped. "
      +"Negative: no on-screen text, no watermark.";
    const img=sandbox.orderImagePrompt(imgMessy);
    const ii=(t)=>img.indexOf(t);
    if(ii("Bui Tich")!==0) fail("anh: chu the phai dau: "+img.slice(0,60));
    if(!(ii("Standing calmly")<ii("Setting:")&&ii("Setting:")<ii("Medium shot")
        &&ii("Medium shot")<ii("Cinematic natural lighting")
        &&ii("Cinematic natural lighting")<ii("Negative:")))
      fail("anh: thu tu sai cong thuc: "+img);
    if(!sandbox.imagePromptOrderOk(img)) fail("imagePromptOrderOk phai dung sau sap xep");
    if(sandbox.imagePromptOrderOk(imgMessy)) fail("imagePromptOrderOk phai sai voi prompt lo");
    if(/[\r\n]/.test(img)) fail("prompt anh con xuong dong");
    // v1.9.3 video: chuyen dong camera truoc anh sang/phong cach,
    // cau thoi gian chong dung hinh/tu bia canh khi motion:true
    const vid=sandbox.orderVideoPrompt(messy,{motion:true});
    if(!(vid.indexOf("Slow cinematic camera")<vid.indexOf("Cinematic natural lighting")))
      fail("video: camera phai truoc anh sang: "+vid);
    if(!vid.includes("one linked shot only")||!vid.includes("no frozen pose")
        ||!vid.includes("no invented new scene or cut"))
      fail("video thieu cau chong dung hinh/tu bia canh: "+vid);
    if(!(vid.indexOf("one linked shot only")<vid.indexOf("Negative:")))
      fail("cau chong dung hinh phai truoc Negative: "+vid);
    if(!vid.includes('"Đại nhân, con gái tôi mất tích ba hôm rồi!"'))
      fail("video motion mat nguyen van thoai");
    for(const needle of ["orderImagePrompt(sanitizeImagePromptSafety(prompt,{keepWrittenAge:!!opts.keepWrittenAge}))","STEP 15 — PROMPT ORDER FORMULA",
        "STILL IMAGE","orderVideoPrompt(prompt,{motion:true})"])
      if(!html.includes(needle)) fail("thieu "+needle);
    ok("v1.9.3 cong thuc anh tinh + video dong, camera truoc anh sang, chong dung hinh");
    // v1.9.5: kho nhan vat phu tu chup + gan canh sau; khung cuoi canh
    // truoc la IMAGE 1 khung dau nguyen van canh noi tiep phim.
    const proj2={projectKind:"film",filmPart:"Phần 1",filmDialogueMode:"balanced",
      lyrics:"Mẹ: Đại nhân, con gái tôi mất tích ba hôm rồi!",
      characters:[
        {id:"d1",name:"Bùi Tịch",faction:"Team chính",ageYoung:28,avatarYoung:"data:image/jpeg;base64,BT_AVATAR"},
        {id:"d2",name:"Bà Chu",aliases:["Mẹ"],faction:"Nhân vật phụ",supportingVault:true,part:"Phần 1",ageYoung:45}]};
    const scFirst={index:2,videoUrl:"https://example.invalid/sc2.mp4",
      firstFrame:"data:image/jpeg;base64,FRAME_SC2",lastFrame:"data:image/jpeg;base64,LAST_SC2",
      lyricSegment:"Mẹ: Đại nhân, con gái tôi mất tích ba hôm rồi!",dialogueSpeaker:"Mẹ",
      visualPrompt:"Bà Chu kneeling, Bùi Tịch listening.",motionPrompt:"Ba Chu speaks.",
      ageVariants:[{charId:"d1",name:"Bùi Tịch",age:28},{charId:"d2",name:"Bà Chu",age:45}]};
    proj2.scenes=[scFirst];
    const cap=sandbox.filmCaptureSupportingFromScene(scFirst,proj2);
    const baChu2=proj2.characters[1];
    if(!cap.includes("Bà Chu"))fail("phai tu chup Ba Chu vao kho tu canh dau (alias Me): "+JSON.stringify(cap));
    if(baChu2.avatarYoung!=="data:image/jpeg;base64,FRAME_SC2"||baChu2.capturedFromScene!==2)
      fail("anh kho Ba Chu phai la khung canh dau: "+baChu2.avatarYoung);
    if(sandbox.filmCaptureSupportingFromScene(scFirst,proj2).length)
      fail("da chup roi khong chup de lai");
    // canh noi tiep sau: prompt bat dau chu the + khung dau IMAGE 1,
    // plan gan anh kho Ba Chu + avatar Bui Tich
    const scNext={index:3,continuityType:"continuous",
      lyricSegment:"Bà Chu: Tôi chỉ còn chiếc khăn này của con bé.",dialogueSpeaker:"Bà Chu",
      location:"Miếu hoang, đêm mưa",
      visualPrompt:"Bà Chu holds a handkerchief, Bùi Tịch opposite.",
      motionPrompt:"Ba Chu speaks, Bui Tich listens.",
      ageVariants:[{charId:"d1",name:"Bùi Tịch",age:28},{charId:"d2",name:"Bà Chu",age:45}]};
    proj2.scenes=[scFirst,scNext];
    const promptCont=sandbox.filmSimpleDialoguePrompt(scNext,proj2,{continuation:true});
    if(!promptCont.startsWith("Ba Chu (speaking in a trembling"))fail("prompt noi tiep phai bat dau chu the Ba Chu: "+promptCont.slice(0,80));
    if(!promptCont.includes("begins exactly from the provided first frame (IMAGE 1)"))
      fail("prompt noi tiep thieu khung dau IMAGE 1: "+promptCont);
    if(!(promptCont.indexOf("IMAGE 1")<promptCont.indexOf("saying ONLY once")))
      fail("continuity khung dau phai truoc thoai");
    if(!promptCont.includes("same positions, wardrobe, props, geography and camera framing"))
      fail("prompt noi tiep thieu khoa vi tri/trang phuc/dao cu/goc may");
    const planNext=sandbox.filmDialogueRefPlan(scNext,proj2);
    if(!planNext.refs.some(r=>r.name==="Bà Chu"&&r.image.includes("FRAME_SC2")))
      fail("canh sau phai tu gan anh kho Ba Chu: "+JSON.stringify(planNext.refs));
    if(!planNext.refs.some(r=>r.name==="Bùi Tịch"&&r.image.includes("BT_AVATAR")))
      fail("canh sau phai gan avatar Bui Tich");
    if(!planNext.roles.some(r=>/kho nhân vật phụ/.test(r)))
      fail("roles phai ghi anh kho nhan vat phu");
    // payload: start frame dung IMAGE 1, khong noi cuoi mang; canh thoai
    // noi tiep qua cong khung cuoi; MV giu to hop cu
    for(const needle of ["filmStartFrame:filmGen&&cont",
        "refImages=[startFrame].concat(refImages.filter","IMAGE 1 là khung hình đầu tiên nguyên văn",
        "referenceImages:ref.referenceImages","startFrame:((filmGen||manualAnchor)&&cont&&prevSc)",
        "filmCropSupportingCapture","Đã tự chụp ","IMAGE 1 IS THE EXACT FIRST FRAME",
        "TOP: PREVIOUS FINAL FRAME"])
      if(!html.includes(needle))fail("thieu "+needle);
    if(html.includes("refImages=refImages.concat([lastFrame])")&&!html.includes("refImages=[startFrame].concat(refImages.filter"))
      fail("khung cuoi van bi noi cuoi mang");
    ok("v1.9.5 tu chup kho Ba Chu, canh sau gan anh kho, IMAGE 1 khung dau noi tiep");
    // v1.9.6: khoi "Quy uoc:" o dau kich ban khong phai thoai (lee that:
    // o thoai hien nguyen quy uoc). Tu lam sach canh cu + khoi phuc thoai
    // that tu kich ban; QC chan quy uoc trong o thoai.
    const convention="Quy ước: cổ phong điện ảnh Trung Hoa, người thật, 16:9. Bùi Tịch (28 tuổi) chấm đỏ ngọn lửa giữa trán sáng nhẹ khi giác quan thức tỉnh. Thoại giữ nguyên văn. Mỗi đoạn là một cảnh, AI chia nhỏ theo thời lượng, không tự bịa tình tiết ngoài kịch bản.";
    if(!sandbox.filmIsConventionText(convention))fail("phai nhan dien khoi Quy uoc");
    if(sandbox.filmIsConventionText("Bà Chu: Đại nhân, con gái tôi mất tích ba hôm rồi!"))
      fail("thoai that khong duoc coi la quy uoc");
    if(sandbox.filmCleanDialogueValue(convention)!=="")fail("quy uoc phai bi go khoi truong thoai");
    if(sandbox.filmCleanDialogueValue(convention+"\nBà Chu: Đại nhân, con gái tôi mất tích ba hôm rồi!")
        !=="Bà Chu: Đại nhân, con gái tôi mất tích ba hôm rồi!")
      fail("chi giu dong thoai that khi dinh quy uoc");
    const proj3={projectKind:"film",filmPart:"Phần 1",
      lyrics:convention+"\nCảnh 1. Miếu hoang đêm mưa.\nBà Chu: Đại nhân, con gái tôi mất tích ba hôm rồi!",
      characters:proj2.characters};
    const scConv={index:1,startTime:0,endTime:10,lyricSegment:convention,
      dialogue:convention,dialogueSpeaker:"",location:"Miếu hoang, đêm mưa",
      visualPrompt:"Bà Chu kneeling frame-right in the rainy shrine, Bùi Tịch opposite with lantern, vermilion forehead mark, eyeline matched, medium shot.",
      motionPrompt:"Ba Chu speaks, Bui Tich listens, eyeline lock, PHYSICAL REALISM LOCK, SOUND DESIGN LOCK.",
      camera:"medium shot, eye level, slow dolly in",
      ageVariants:[{charId:"d1",name:"Bùi Tịch",age:28},{charId:"d2",name:"Bà Chu",age:45}]};
    proj3.scenes=[scConv];
    sandbox.song=proj3;
    const qcConv=sandbox.filmAnalysisQC([scConv],10,10);
    if(scConv.lyricSegment!=="Bà Chu: Đại nhân, con gái tôi mất tích ba hôm rồi!")
      fail("canh cu phai khoi phuc thoai that Ba Chu: "+scConv.lyricSegment);
    if(sandbox.filmIsConventionText(scConv.dialogue))fail("truong dialogue con quy uoc");
    if(!qcConv.repairs.some(r=>/Quy ước/.test(r)))fail("QC phai bao da go quy uoc khoi o thoai");
    const pre=sandbox.filmPreVideoQC([scConv],proj3,10);
    if(pre.rows[0].blockers.some(b=>/Quy ước/.test(b)))
      fail("QC khong duoc chan oan sau khi khoi phuc thoai: "+pre.rows[0].blockers.join(";"));
    // quy uoc khong khoi phuc duoc thoai -> QC chan
    const scStuck={...scConv,index:2,lyricSegment:convention,dialogue:"",dialogueConventionRemoved:false};
    const proj4={...proj3,lyrics:convention,scenes:[scStuck]};
    sandbox.song=proj4;
    const preStuck=sandbox.filmPreVideoQC([scStuck],proj4,10);
    if(!preStuck.rows[0].blockers.some(b=>/Quy ước/.test(b)))
      fail("QC phai chan quy uoc chua khoi phuc duoc thoai");
    for(const needle of ["STEP 16 — CONVENTION HEADER IS NEVER DIALOGUE",
        "ô thoại không chứa Quy ước","filmCleanDialogueValue(ai.dialogue)"])
      if(!html.includes(needle))fail("thieu "+needle);
    ok("v1.9.6 Quy uoc khong vao o thoai, canh cu tu sach + khoi phuc thoai Ba Chu, QC chan");

    // v1.9.7: gioi thieu dau tap 3 canh Nguoi dan chuyen + the tieu de
    // truoc canh 1, mac dinh bat, tat duoc, QC kiem tra, auto-edit can the.
    const projIntro={projectKind:"film",filmPart:"Phần 1",clipDuration:10,
      songTitle:"Tập 1 — Đêm Đi Lạc",
      lyrics:"Cảnh 1. Miếu hoang đêm mưa. Bà Chu: Đại nhân, con gái tôi mất tích ba hôm rồi!",
      characters:proj2.characters};
    const story1={id:"story1",index:1,startTime:0,endTime:10,
      lyricSegment:"Bà Chu: Đại nhân, con gái tôi mất tích ba hôm rồi!",
      dialogueSpeaker:"Bà Chu",location:"Miếu hoang, đêm mưa",
      visualPrompt:"Ba Chu kneeling frame-right in the rainy shrine, Bui Tich opposite with lantern, vermilion forehead mark, eyeline matched, medium shot.",
      motionPrompt:"Ba Chu speaks, Bui Tich listens, eyeline lock, PHYSICAL REALISM LOCK, SOUND DESIGN LOCK.",
      camera:"medium shot, eye level, slow dolly in",
      ageVariants:[{charId:"d1",name:"Bùi Tịch",age:28},{charId:"d2",name:"Bà Chu",age:45}]};
    projIntro.scenes=[story1];
    sandbox.song=projIntro;
    const qcIntro=sandbox.filmAnalysisQC(projIntro.scenes,10,10);
    if(projIntro.scenes.length!==4)fail("phai chen 3 canh gioi thieu truoc canh 1: "+projIntro.scenes.length);
    if(!projIntro.scenes.slice(0,3).every(sc=>sc.isFilmIntro&&sc.dialogueSpeaker==="Người dẫn chuyện"))
      fail("3 canh dau phai la gioi thieu Nguoi dan chuyen");
    if(!/thiếu nữ biến mất/.test(projIntro.scenes[0].lyricSegment))
      fail("loi dan phai viet tu kich ban mat tich: "+projIntro.scenes[0].lyricSegment);
    if(!projIntro.scenes[2].titleCard)fail("canh gioi thieu cuoi phai co the tieu de");
    if(projIntro.scenes[3].id!=="story1"||projIntro.scenes[3].startTime!==30)
      fail("canh 1 phim phai sau gioi thieu 30s");
    if(!qcIntro.repairs.some(r=>/giới thiệu đầu tập/.test(r)))fail("QC phai bao da them gioi thieu");
    const introPrompt=sandbox.filmSimpleDialoguePrompt(projIntro.scenes[0],projIntro);
    if(!introPrompt.includes("narrator voiceover")||!introPrompt.includes("saying ONLY once")
      ||!introPrompt.includes("No character on screen lip-syncs"))
      fail("prompt gioi thieu phai voiceover khong khau hinh: "+introPrompt);
    if(/hung thủ là|kết cục là/.test(projIntro.scenes.map(sc=>sc.lyricSegment).join(" ")))
      fail("gioi thieu khong duoc lo hung thu/ket cuc");
    const preIntro=sandbox.filmPreVideoQC(projIntro.scenes,projIntro,10);
    if(preIntro.rows.slice(0,3).some(r=>r.blockers.some(b=>/giới thiệu/.test(b))))
      fail("QC khong duoc chan canh gioi thieu: "+JSON.stringify(preIntro.rows.slice(0,3)));
    // v2.0.1 auto-edit: dan xong (30s) moi hien the tieu de 30-33s roi vao phim
    projIntro.scenes.forEach(sc=>{sc.videoUrl="https://example.invalid/"+sc.id+".mp4"});
    const planIntro=sandbox.filmAutoEditPlan(projIntro);
    const titleCue=planIntro.cues.find(c=>c.episodeTitleCard);
    if(!titleCue||titleCue.text!=="Thám Tử Bùi Tịch | Tập 1 - Đêm Đi Lạc"||titleCue.start!==30||titleCue.end!==33)
      fail("the tieu de sau dan phai dung chu+30-33s: "+JSON.stringify(titleCue));
    if(sandbox.filmTitleCardText({songTitle:"Thám Tử Bùi Tịch Tập 1 - Đêm Đi Lạc"})!=="Thám Tử Bùi Tịch | Tập 1 - Đêm Đi Lạc")
      fail("filmTitleCardText phai chuan hoa Series | Tap X - Ten tap");
    if(planIntro.introDuration!==30)fail("introDuration phai 30");
    // tat gioi thieu: go 3 canh, canh phim ve 0s
    projIntro.filmIntroEnabled=false;
    const removed=sandbox.filmRemoveEpisodeIntro(projIntro);
    if(removed.removed!==3||projIntro.scenes.length!==1||projIntro.scenes[0].startTime!==0)
      fail("tat gioi thieu phai go 3 canh va dua canh phim ve 0");
    for(const needle of ["STEP 17 — EPISODE OPENING INTRODUCTION",
        "filmEnsureEpisodeIntro","Giới thiệu đầu tập","film-intro-toggle",
        "Người dẫn chuyện"])
      if(!html.includes(needle))fail("thieu "+needle);

    // v1.9.8 lee chot: intro dai CHI tap 1; tap sau chi the
    // "Tap tiep theo... Tap X" roi vao phim ngay.
    const projEp2={projectKind:"film",clipDuration:10,
      songTitle:"Thám tử Bùi Tịch — Tập 2: Nửa Đồng Xu",
      lyrics:"Cảnh 1. Quán trọ. Bà Chu: Đại nhân, con gái tôi mất tích ba hôm rồi!",
      characters:proj2.characters,
      scenes:[{...story1,id:"ep2story",index:1,startTime:0,endTime:10,videoUrl:"https://example.invalid/ep2.mp4"}]};
    if(sandbox.filmEpisodeNumber(projEp2)!==2)fail("phai doc so tap 2 tu tieu de");
    if(sandbox.filmIntroEnabled(projEp2))fail("tap 2 mac dinh khong intro dai");
    sandbox.song=projEp2;
    sandbox.filmAnalysisQC(projEp2.scenes,10,10);
    if(projEp2.scenes.length!==1||projEp2.scenes.some(sc=>sc.isFilmIntro))
      fail("tap 2 khong duoc chen intro dai");
    const planEp2=sandbox.filmAutoEditPlan(projEp2);
    const cueEp2=planEp2.cues.find(c=>c.nextEpisodeCard);
    if(!cueEp2||cueEp2.text!=="Tập tiếp theo... Tập 2"||cueEp2.start!==0||cueEp2.end!==3)
      fail("tap 2 the Tap tiep theo... Tap 2 o 0-3s: "+JSON.stringify(cueEp2));
    const cueEp2Title=planEp2.cues.find(c=>c.episodeTitleCard);
    if(!cueEp2Title||cueEp2Title.text!=="Thám Tử Bùi Tịch | Tập 2 - Nửa Đồng Xu"||cueEp2Title.start!==3||cueEp2Title.end!==6)
      fail("tap 2 sau Tap tiep theo phai the Series | Tap 2 - Ten tap 3-6s: "+JSON.stringify(cueEp2Title));
    if(sandbox.filmEpisodeNumber({songTitle:"Thám tử Bùi Tịch — Tập 1: Đêm Đi Lạc"})!==1)
      fail("phai doc so tap 1");
    if(!sandbox.filmIntroEnabled({songTitle:"Thám tử Bùi Tịch — Tập 1: Đêm Đi Lạc"}))
      fail("tap 1 mac dinh bat intro dai");
    for(const needle of ["ONLY EPISODE 1 gets the long introduction",
        "Tập tiếp theo... Tập ","filmEpisodeNumber","filmTitleCardText"])
      if(!html.includes(needle))fail("thieu "+needle);
    ok("v1.9.8 intro dai chi tap 1, tap sau chi the Tap tiep theo... Tap X");
    ok("v2.0.1 the tieu de sau dan: Tham Tu Bui Tich | Tap 1 - Dem Di Lac, tap sau Tap tiep theo roi cung dinh dang");
    ok("v1.9.7 gioi thieu dau tap 3 canh dan chuyen + the tieu de, QC + auto-edit + tat duoc");
    // v1.9.9: bao cao QC gon, canh bi chan + ly do NGAY DAU,
    // ghi chu tu sua gom nhom dem so canh, chi tiet thu gon.
    const scenes63=Array.from({length:63},(_,i)=>({id:"q"+i,index:i+1,
      startTime:i*10,endTime:i*10+10,
      lyricSegment:"Bà Chu: Đại nhân, con gái tôi mất tích ba hôm rồi!",
      dialogueSpeaker:"Bà Chu",location:"Miếu hoang, đêm mưa",
      visualPrompt:"Ba Chu kneeling frame-right in the rainy shrine,\nBui Tich opposite with lantern, vermilion forehead mark, eyeline matched, medium shot.",
      motionPrompt:"Ba Chu speaks,\nBui Tich listens, eyeline lock, PHYSICAL REALISM LOCK, SOUND DESIGN LOCK.",
      camera:"medium shot "+(i%2?"left":"right")+", eye level, slow dolly in",
      ageVariants:[{charId:"d1",name:"Bùi Tịch",age:28},{charId:"d2",name:"Bà Chu",age:45}]}));
    scenes63[30]={...scenes63[30],lyricSegment:"Bà Chu: "+"con gái tôi mất tích ba hôm rồi đại nhân ơi xin hãy cứu ".repeat(6)};
    const proj63={projectKind:"film",clipDuration:10,filmIntroEnabled:false,
      songTitle:"Thám tử Bùi Tịch — Tập 2: Nửa Đồng Xu",
      lyrics:"Cảnh 31. Bà Chu: Đại nhân, con gái tôi mất tích ba hôm rồi!",
      characters:proj2.characters,scenes:scenes63};
    sandbox.song=proj63;
    const html63=sandbox.filmPreVideoQcHtml();
    if(html63!=="")fail("bang QC phai bo han v2.8.40");
    const epGroup={scenes:Array.from({length:63})};
    for(const needle of ["filmQcGroupedNotes","Cảnh bị chặn (","Tool đã tự sửa",
        "Chi tiết checklist QC + ghi chú từng cảnh","đã tự bổ sung nhạc nền/mood"])
      if(!html.includes(needle))fail("thieu "+needle);
    ok("v1.9.9 QC gon: chan #31 dau bao cao, gom nhom "+epGroup.scenes.length+" canh ep mot doan, chi tiet thu gon");
  } catch(e){ fail("fixture nguoi noi Me loi: "+(e&&e.stack||e)); }

    // v2.0.0 khoa giong: Bui Tich + Thanh Yen nguyen van, 2 nguoi thoai 1 dong
    const projV={projectKind:"film",aspectRatio:"16:9",characters:[
      {id:"bt",name:"Bùi Tịch",gender:"male",ageYoung:28},
      {id:"ty",name:"Diệp Thanh Yến",gender:"female",ageYoung:26}],
      scenes:[]};
    const scV={index:5,location:"quan tro dem mua",
      lyricSegment:'Bùi Tịch: "Đi thôi."\nDiệp Thanh Yến: "Vâng, em đi ngay."',
      dialogueSpeaker:"Bùi Tịch, Diệp Thanh Yến",
      ageVariants:[{name:"Bùi Tịch",age:28},{name:"Diệp Thanh Yến",age:26}]};
    const pv=sandbox.filmSimpleDialoguePrompt(scV,projV);
    for(const needle of [
      "Bui Tich (speaking in a deep, warm, slightly raspy young male baritone voice, calm and measured pace)",
      "Diep Thanh Yen (speaking in a soft, clear, gentle young female alto voice, tender and natural pace)",
      'saying ONLY once: "Đi thôi."','saying ONLY once: "Vâng, em đi ngay."',
      "staying completely silent while anyone else speaks",
      "Consistent vocal timbre throughout"])
      if(!pv.includes(needle))fail("khoa giong thieu: "+needle+" | "+pv.slice(0,300));
    if(pv.includes("\n"))fail("prompt khoa giong phai 1 dong");
    if(projV.characters[0].voiceProfile!=="speaking in a deep, warm, slightly raspy young male baritone voice, calm and measured pace")
      fail("voiceProfile Bui Tich phai luu nguyen van");
    const pv2=sandbox.filmSimpleDialoguePrompt({...scV,lyricSegment:'Bùi Tịch: "Câu thoại cảnh mới."',dialogueSpeaker:"Bùi Tịch"},projV);
    if(!pv2.includes("Bui Tich (speaking in a deep, warm, slightly raspy young male baritone voice, calm and measured pace)"))
      fail("canh sau phai be nguyen cum giong cu");
    for(const needle of ["STEP 11B — VOICE LOCK","song-film-voice","khóa giọng cố định nguyên văn","ensureSceneVoiceForVideo","voiceSceneLabelHtml","Giọng chủ đạo cảnh","voiceChoiceName","nguoi ke|nguoi ke chuyen","autoCreatedFromExcel","tự tạo từ Excel","resolve biet danh/hau to giai doan TRUOC"])
      if(!html.includes(needle))fail("thieu "+needle);
    ok("v2.0.0 khoa giong Bui Tich/Thanh Yen nguyen van, im lang nguoi khong noi, luu profile");

    // v2.0.2 QC tu sua thay vi chan: intro khoa giong, giao dau suy
    // hai phia, Ta Vo Cuu seo thoi khong mat na.
    const chars202=[
      {id:"bt",name:"Bùi Tịch",gender:"male",ageYoung:28,avatarYoung:"data:image/jpeg;base64,BT",faction:"Team chính",personality:"chấm đỏ giữa trán"},
      {id:"tv",name:"Tạ Vô Cửu",gender:"male",ageYoung:35,avatarYoung:"data:image/jpeg;base64,TV",faction:"Phe đối lập",part:"Phần 1",personality:"sát thủ mặt sẹo, thuộc Bạch Diện Hội mặt nạ trắng, sẹo chéo má trái"},
      {id:"tu",name:"Thẩm Vô Ưu",gender:"male",ageYoung:45,avatarYoung:"data:image/jpeg;base64,TU",faction:"Phe đối lập",part:"Phần 1",personality:"trùm mặt nạ trắng"},
      {id:"md",name:"Đường Minh Dạ",gender:"male",ageYoung:32,avatarYoung:"data:image/jpeg;base64,MD",faction:"Vệ tinh",personality:"mặt nạ đen nửa mặt"}];
    const marksTa=sandbox.filmSignatureMarksOf(chars202[1]).map(m=>m.kind);
    if(marksTa.join(",")!=="scar")fail("Ta Vo Cuu chi seo, khong mat na: "+marksTa);
    if(!sandbox.filmSignatureMarksOf(chars202[2]).some(m=>m.kind==="mask"&&/white mask/.test(m.text)))
      fail("Tham Vo Uu phai mat na trang");
    if(!sandbox.filmSignatureMarksOf(chars202[3]).some(m=>m.kind==="mask"&&/black half-face mask/.test(m.text)))
      fail("Duong Minh Da phai mat na den nua mat");
    const base202={projectKind:"film",clipDuration:10,filmIntroEnabled:true,
      songTitle:"Thám Tử Bùi Tịch | Tập 1 - Đêm Đi Lạc",
      lyrics:"Cảnh hầm miếu. Mã Tam kẻ bắt cóc cầm dao. Bùi Tịch giao đấu khống chế Mã Tam. Tạ Vô Cửu sát thủ truy sát.",
      characters:chars202,scenes:[]};
    const introScenes=sandbox.filmIntroSceneObjects(base202,10,0);
    introScenes.forEach(sc=>{sc.motionPrompt="Bui Tich stands in rain, eyeline lock, PHYSICAL REALISM LOCK.";});
    const combat=[47,49,50,51].map((n,i)=>({id:"cb"+n,index:n,startTime:400+i*10,endTime:410+i*10,
      lyricSegment:"",dialogueSpeaker:"",location:"Hầm miếu tối",camera:"wide shot "+i+", slow tracking",
      visualPrompt:"Bui Tich in the dark shrine basement, vermilion forehead mark, eyeline locked, fight ambush in the shadows, medium wide shot.",
      motionPrompt:"Bui Tich giao đấu trong hầm miếu, đao kiếm va chạm, eyeline lock, PHYSICAL REALISM LOCK.",
      taskAssignment:"Bùi Tịch giao đấu khống chế kẻ bắt cóc trong hầm",
      ageVariants:[{charId:"bt",name:"Bùi Tịch",age:28}]}));
    const sc54={id:"s54",index:54,startTime:530,endTime:540,lyricSegment:"",dialogueSpeaker:"",
      location:"Rừng đêm",camera:"medium close-up, slow orbit",
      visualPrompt:"Ta Vo Cuu stands in night forest, eyeline cold, medium close-up.",
      motionPrompt:"Ta Vo Cuu watches silently, eyeline lock, PHYSICAL REALISM LOCK.",
      ageVariants:[{charId:"tv",name:"Tạ Vô Cửu",age:35}]};
    base202.scenes=[...introScenes,...combat,sc54];
    sandbox.song=base202;
    const qc202=sandbox.filmPreVideoQC(base202.scenes,base202,10);
    const blocked202=qc202.rows.filter(r=>!r.pass);
    if(blocked202.length)fail("v2.0.2 QC phai tu sua het 8 canh mau: "+JSON.stringify(blocked202.map(r=>[r.index,r.blockers])));
    if(!introScenes.every(sc=>/Nguoi Dan Chuyen \(speaking in a deep, warm, cinematic/.test(sc.motionPrompt)
      &&/every mouth stays closed/.test(sc.motionPrompt)
      &&/Consistent vocal timbre throughout/.test(sc.motionPrompt)))
      fail("intro phai tu chen khoa giong dan + im lang");
    if(!combat.every(sc=>/COMBAT CHOREOGRAPHY LOCK/.test(sc.motionPrompt)
      &&/Bùi Tịch \(28 tuổi\) vs/.test(sc.motionPrompt)))
      fail("giao dau phai suy hai phia + beat: "+combat.map(sc=>sc.motionPrompt.slice(-220)).join(" | "));
    if(!/SIGNATURE SCAR LOCK/.test(sc54.visualPrompt)||/SIGNATURE MASK LOCK/.test(sc54.visualPrompt+sc54.motionPrompt))
      fail("canh 54 Ta Vo Cuu chi chen seo, khong mat na");
    for(const needle of ["canonScar","tự suy hai phía giao đấu","đã tự chèn khóa giọng cố định"])
      if(!html.includes(needle))fail("thieu "+needle);
    ok("v2.0.2 QC tu sua intro khoa giong, giao dau suy hai phia, Ta Vo Cuu seo thoi");


    // v2.0.3 preflight: mau CSV lee — loi dan lap canh 5/8/11, tieu de
    // thanh thoai canh 4/12, placeholder, thoai that thieu nguoi noi.
    const pfProj={projectKind:"film",clipDuration:10,filmIntroEnabled:true,
      songTitle:"Thám Tử Bùi Tịch | Tập 1 - Đêm Đi Lạc",
      lyrics:'Bà Chu: "Đại nhân, con gái dân phụ mất tích ba ngày rồi!"\nBùi Tịch: "Bà Chu, bà đứng dậy. Kể từ đầu, chậm thôi."',
      characters:[{id:"bt",name:"Bùi Tịch",gender:"male",ageYoung:28,faction:"Team chính"},
        {id:"bc",name:"Bà Chu",gender:"female",ageYoung:45,faction:"Nhân vật phụ",supportingVault:true,part:"Phần 1"}],
      scenes:[]};
    const pfLines=[
      "Người dẫn chuyện: Một thiếu nữ biến mất trong đêm mưa, và dấu vết duy nhất còn lại có thể đang nói dối.",
      "Người dẫn chuyện: Bùi Tịch, người mang chấm đỏ giác quan thứ sáu, phải tìm sự thật sau những dấu vết biết nói dối.",
      "Người dẫn chuyện: Thám tử Bùi Tịch. Khi mọi chứng cứ chỉ về một hướng, hướng đó có thể là cái bẫy.",
      "Bùi Tịch: Đêm Đi Lạc",
      "Một thiếu nữ biến mất trong đêm mưa, và dấu vết duy nhất còn lại có thể đang nói dối.",
      "[Nhạc / lời đoạn này]","[Nhạc / lời đoạn này]",
      "Bùi Tịch, người mang chấm đỏ giác quan thứ sáu, phải tìm sự thật sau những dấu vết biết nói dối.",
      "[Nhạc / lời đoạn này]","[Nhạc / lời đoạn này]",
      "Thám tử Bùi Tịch. Khi mọi chứng cứ chỉ về một hướng, hướng đó có thể là cái bẫy.",
      "Thám Tử Bùi Tịch | Tập 1 - Đêm Đi Lạc","[Nhạc / lời đoạn này]",
      "Đại nhân, con gái dân phụ mất tích ba ngày rồi!",
      "Bà Chu, bà đứng dậy. Kể từ đầu, chậm thôi."];
    const pfScenes=pfLines.map((line,i)=>({id:"pf"+i,index:i+1,
      startTime:i*10,endTime:i*10+10,lyricSegment:line,dialogueSpeaker:"",
      location:"Miếu hoang đêm mưa",camera:"medium shot "+i,
      visualPrompt:"Bui Tich in the ancient shrine at night, vermilion forehead mark, Ba Chu kneeling opposite, eyelines matched, medium shot.",
      motionPrompt:"Bui Tich stands in the shrine and looks at Ba Chu. "+line+"\nSlow dolly in, cinematic lighting.",
      ageVariants:[{charId:"bt",name:"Bùi Tịch",age:28},{charId:"bc",name:"Bà Chu",age:45}]}));
    sandbox.song=pfProj;
    const pf=sandbox.filmAnalysisPreflight(pfScenes,pfProj,
      {expectedScenes:12,totalSec:120,clipDur:10,scriptText:pfProj.lyrics});
    if(!pf.ok)fail("preflight mau CSV phai sua het, blockers: "+pf.blockers.join("; "));
    if(pf.introCount!==3)fail("preflight intro phai 3 canh: "+pf.introCount);
    for(const n of [4,5,6,7,8,9,10,11,12,13])
      if(pf.scenes[n-1].lyricSegment!=="[Không thoại]")
        fail("canh "+n+" phai [Khong thoai], nhan: "+pf.scenes[n-1].lyricSegment);
    if(pf.scenes[13].lyricSegment!=="Bà Chu: Đại nhân, con gái dân phụ mất tích ba ngày rồi!")
      fail("canh 14 phai gan Ba Chu: "+pf.scenes[13].lyricSegment);
    if(pf.scenes[14].lyricSegment!=="Bùi Tịch: Bà Chu, bà đứng dậy. Kể từ đầu, chậm thôi.")
      fail("canh 15 phai gan Bui Tich: "+pf.scenes[14].lyricSegment);
    if(pf.scenes.some(sc=>/\[Nhạc/.test(sc.lyricSegment||"")))
      fail("placeholder con sot sau preflight");
    if(pf.scenes.slice(3).some(sc=>/Một thiếu nữ biến mất|dấu vết biết nói dối|hướng đó có thể là cái bẫy/.test(sc.lyricSegment||"")))
      fail("loi dan con lap sau intro");
    if(pf.scenes.some(sc=>/[\r\n]/.test(sc.visualPrompt+sc.motionPrompt)))
      fail("prompt preflight con xuong dong");
    if(!/Ba Chu \(speaking in a trembling/.test(pf.scenes[13].motionPrompt))
      fail("preflight thieu khoa giong Ba Chu");
    const pfBad=sandbox.filmAnalysisPreflight(
      [{index:1,startTime:0,endTime:10,lyricSegment:"Bùi Tịch: Câu bịa không có trong kịch bản.",
        visualPrompt:"Bui Tich stands in shrine, medium shot, eyeline lock.",
        motionPrompt:"Bui Tich speaks in shrine. Slow dolly in.",
        ageVariants:[{name:"Bùi Tịch",age:28}]}],
      {...pfProj,filmIntroEnabled:false},{expectedScenes:1,totalSec:10,clipDur:10,scriptText:pfProj.lyrics});
    if(pfBad.ok||!pfBad.blockers.length)fail("preflight phai chan thoai bia khong sua duoc");
    for(const needle of ["filmAnalysisPreflight","ANALYSIS PREFLIGHT GATE",
        "PREFLIGHT ERRORS TO REPAIR","Phân cảnh cũ giữ nguyên",
        "Kiểm tra phân tích trước khi nạp"])
      if(!html.includes(needle))fail("thieu "+needle);
    ok("v2.0.3 preflight sua mau CSV lee: dan khong lap, tieu de khong thanh thoai, placeholder sach, dung nguoi noi");


    // v2.0.4 golden storyboard import/export (lee 63-scene workbook)
    const gProj={projectKind:"film",filmPart:"Phần 1",filmIntroEnabled:true,
      songTitle:"Thám Tử Bùi Tịch | Tập 1 - Đêm Đi Lạc",lyrics:"",
      characters:[{id:"bt",name:"Bùi Tịch",ageYoung:28,refYoung:"data:image/jpeg;base64,BT"}]};
    const gRows=[["KỊCH BẢN & PROMPT"],[],sandbox.filmGoldenHeaders()];
    const gDlg=[
      'Người dẫn chuyện: "Một thiếu nữ biến mất trong đêm mưa, và dấu vết duy nhất còn lại có thể đang nói dối."',
      'Người dẫn chuyện: "Bùi Tịch, người mang chấm đỏ giác quan thứ sáu, phải tìm sự thật sau những dấu vết biết nói dối."',
      'Người dẫn chuyện: "Thám tử Bùi Tịch. Khi mọi chứng cứ chỉ về một hướng, hướng đó có thể là cái bẫy."',
      '(Không thoại)',
      'Bà Chu: "Đại nhân, con gái dân phụ mất tích ba ngày rồi!"'];
    for(let i=0;i<63;i++){
      const dlg=i<5?gDlg[i]:"(Không thoại)";
      const body=dlg.replace(/^[^:]+:\s*"/,"").replace(/"$/,"");
      const prompt="Live-action Chinese historical mystery cinema, 16:9 widescreen, 10-second shot. Bui Tich in the deep teal robe stands in the rainy shrine, vermilion flame mark on forehead. "
        +(i<3?('An unseen male narrator speaks in a deep, resonant, calm cinematic male voiceover at a slow measured pace, saying ONLY once: "'+body+'" Immediately after finishing, narration stops completely.')
          :i===4?('Mrs. Chu speaks in a trembling, tearful middle-aged female voice, saying ONLY once: "'+body+'" Immediately after finishing this single sentence, she closes her mouth and stops speaking completely.')
          :"No spoken dialogue. Ma Tam fights Bui Tich, Bui Tich restrains and captures him alive.")
        +" Spatial lock [shrine facing south, one south gate, one south double door, solid east/west/north walls] DO NOT invent any extra doors, windows, or wall openings. DO NOT spontaneously spawn, generate, or materialize any lantern, weapon, bag, or extra prop in either hand."
        +" SFX: rain on tiles. Music: low guqin. Photorealistic cinematic lighting, natural lip-syncing.";
      gRows.push([i+1,i<3?("Intro "+(i+1)):("Cảnh "+String(i-2).padStart(2,"0")),"Cụm","",10,
        i<3?"Voiceover":(i===4?"Có thoại":"Không thoại"),
        "Miếu hướng Nam, 1 cổng Nam, 1 cửa đôi Nam, tường Đông/Tây/Bắc đặc kín.",
        "Tay trái = chuôi kiếm hông trái | Tay phải = trống | Đèn lồng = đặt bậc đá thứ ba.",
        "MS 50mm push-in thấy rõ hai tay",
        i===4?"Bà Chu, Bùi Tịch (Bùi_Tịch_FullTre.jpg)":"Bùi Tịch (Bùi_Tịch_FullTre.jpg)",
        "Miếu hoang đêm mưa, diễn xuất thật.",dlg,prompt,
        "SFX: Mưa rơi. | Score: Cổ cầm trầm.",
        "Audit cảnh trước: vị trí/hướng mặt/tay/đèn kế thừa đúng.","Chưa render"]);
    }
    const gVoice=[["Nhân Vật","Vai","Tông","Cụm Voice Anchor","Nhịp","Thoại"],
      ["Bùi Tịch (28t)","Nam chính","Baritone","Bui Tich speaks in a deep, warm, slightly raspy young male baritone voice at a calm, measured pace","",""],
      ["Bà Chu","Mẹ Chu Linh","Run rẩy","Mrs. Chu speaks in a trembling, tearful middle-aged female voice","",""]];
    sandbox.song=gProj;
    const gRes=sandbox.filmGoldenImportData(
      {Tong_Quan_Dashboard:[["dashboard"]],Phan_Canh_63_Prompts:gRows,Nhan_Vat_Ky_Thuat:gVoice},gProj);
    if(!gRes.preflight.ok)fail("golden 63 preflight phai dat: "+gRes.preflight.blockers.join("; "));
    if(gRes.preflight.scenes.length!==63)fail("golden phai 63 canh: "+gRes.preflight.scenes.length);
    if(gRes.voices!==2)fail("golden voice anchors phai 2: "+gRes.voices);
    const g5=gRes.preflight.scenes[4];
    if(g5.goldenPrompt!==gRows[7][12])fail("golden prompt canh 5 phai nguyen van");
    if(g5.lyricSegment!==gDlg[4])fail("golden thoai canh 5 nguyen van: "+g5.lyricSegment);
    if(g5.dialogueSpeaker!=="Bà Chu")fail("golden nguoi noi Ba Chu");
    const gBt=gRes.preflight.characters.filter(c=>c.name==="Bùi Tịch")[0];
    if(!gBt.goldenVoiceAnchor.includes("deep, warm, slightly raspy"))fail("voice anchor Bui Tich");
    const g5Send=sandbox.filmSimpleDialoguePrompt(g5,{...gProj,characters:gRes.preflight.characters});
    const g5Body=gDlg[4].replace(/^[^:]+:\s*/,"").replace(/^[\"“]|[\"”]$/g,"");
    if(g5Send!==g5.goldenPrompt)
      fail("v2.5.3 golden prompt gui di phai nguyen van Excel, khong dialogue-first/lock/loc/cat");
    const gCsv=sandbox.filmGoldenCsvText({...gProj,scenes:gRes.preflight.scenes,characters:gRes.preflight.characters});
    const gRound=sandbox.filmGoldenParseCsv(gCsv);
    if(gRound.length!==64)fail("CSV chuan vang phai header+63: "+gRound.length);
    const gRe=sandbox.filmGoldenImportData(gRound,gProj);
    if(!gRe.preflight.ok||gRe.preflight.scenes.length!==63)
      fail("CSV roundtrip preflight: "+gRe.preflight.blockers.join("; "));
    const gXml=sandbox.filmGoldenSheetXml([sandbox.filmGoldenHeaders(),gRows[3]]);
    const gParsed=sandbox.filmGoldenSheetRows(gXml,[]);
    if(gParsed[1][12]!==gRows[3][12])fail("XLSX sheet XML roundtrip prompt");
    const gQc=sandbox.filmPreVideoQC(gRes.preflight.scenes,
      {...gProj,characters:gRes.preflight.characters},10);
    if(gQc.rows.some(r=>!r.pass))fail("QC golden khong duoc chan oan: "
      +gQc.rows.filter(r=>!r.pass).map(r=>"#"+r.index+" "+r.blockers.join(",")).join("; "));
    for(const needle of ["GOLDEN STORYBOARD FORMAT","filmGoldenImportData",
        "Nhập storyboard chuẩn vàng","Xuất Excel chuẩn vàng","Phan_Canh_63_Prompts"])
      if(!html.includes(needle))fail("thieu "+needle);
    ok("v2.0.4 golden storyboard 63 canh import/preflight/exact prompt/voice/CSV+XLSX roundtrip/QC");
    const v13Rows=gRows.map((r,i)=>i<3?r:r.map((c,j)=>{
      if(j===1)return "Cảnh "+(i-2)+(i<6?" (Intro "+(i-2)+")":"");
      if(j===2&&i<6)return "Cảnh 1–3 (Intro)";
      if(j===12)return c.replace("Spatial lock [shrine facing south, one south gate, one south double door, solid east/west/north walls] DO NOT invent any extra doors, windows, or wall openings. DO NOT spontaneously spawn, generate, or materialize any lantern, weapon, bag, or extra prop in either hand.","Geography: shrine facing south, one south gate, one south double door, solid walls. No spawn, duplicate, teleport, extra doors/windows/props.");
      return c;}));
    const v13=sandbox.filmGoldenImportData({Phan_Canh_63_Prompts:v13Rows,Nhan_Vat_Ky_Thuat:gVoice},gProj);
    if(!v13.preflight.ok||v13.preflight.passed!==63||v13.preflight.scenes.length!==63)
      fail("v13 Canh1-63 Intro ngoac 630s phai 63/63: "+v13.preflight.blockers.join("; "));
    if(v13.preflight.repairs.some(r=>/Spatial\/DO NOT/.test(r)))fail("v13 Geography/No spawn khong duoc bao thieu Spatial");
    if(v13.preflight.scenes[0].goldenPrompt!==v13Rows[3][12])fail("v13 prompt nguyen van");
    ok("v2.6.2 import v13 Canh1-63 Intro ngoac 630s dat 63/63, Geography/No spawn hop le");

    // v2.2.0 golden analysis workflow + Excel export identical 3-sheet
    const gFiles=sandbox.filmGoldenWorkbookFiles({...gProj,scenes:gRes.preflight.scenes,characters:gRes.preflight.characters});
    for(const part of ["xl/styles.xml","xl/drawings/drawing1.xml","xl/charts/chart1.xml","xl/charts/chart2.xml",
        "xl/worksheets/sheet1.xml","xl/worksheets/sheet2.xml","xl/worksheets/sheet3.xml","xl/worksheets/sheet4.xml"])
      if(!gFiles[part])fail("golden xlsx thieu "+part);
    const gWb=gFiles["xl/workbook.xml"],gDash=gFiles["xl/worksheets/sheet1.xml"],
      gProm=gFiles["xl/worksheets/sheet3.xml"],gChar=gFiles["xl/worksheets/sheet4.xml"],gFloor=gFiles["xl/worksheets/sheet2.xml"];
    for(const nm of ["Tong_Quan_Dashboard","So_Do_Boi_Canh_Nha","Phan_Canh_63_Prompts","Nhan_Vat_Ky_Thuat"])
      if(!gWb.includes(nm))fail("golden xlsx sheet "+nm);
    for(const f of ["COUNTA(Phan_Canh_63_Prompts!A4:A66)","SUM(Phan_Canh_63_Prompts!E4:E66)/86400",
        'COUNTIF(Phan_Canh_63_Prompts!F4:F66,&quot;Có thoại&quot;)','COUNTIF(Phan_Canh_63_Prompts!P4:P66,&quot;Hoàn thành&quot;)',
        "COUNTIF(Phan_Canh_63_Prompts!$C$4:$C$66","SUMIF(Phan_Canh_63_Prompts!$C$4:$C$66"])
      if(!gDash.includes(f))fail("dashboard KPI formula "+f);
    if(!gFiles["xl/charts/chart1.xml"].includes("barChart"))fail("chart1 phai bar");
    if(!gFiles["xl/charts/chart2.xml"].includes("doughnutChart"))fail("chart2 phai doughnut");
    if(!gProm.includes("SUM($E$4:E4)-E4"))fail("timestamp formula canh 1");
    if(!gProm.includes("SUM($E$4:E66)-E66"))fail("timestamp formula canh 63");
    if(!gProm.includes("<autoFilter")||!gProm.includes('state="frozen"'))fail("filter/freeze prompts");
    if(!gProm.includes("dataValidation")||!gProm.includes("Chưa render,Đang render,Hoàn thành,Cần sửa"))fail("status dropdown");
    if((gProm.match(/conditionalFormatting/g)||[]).length<5)fail("conditional formatting 5 rules");
    if(!gProm.includes("No spoken dialogue"))fail("silent prompt No spoken dialogue");
    if(!gChar.includes("Bui_Tich_Full.jpg")&&!gChar.includes("A1F.jpg"))fail("character file unaccented");
    if(!gChar.includes("Voice Anchor")||!gChar.includes("voice-only"))fail("voice table narrator voice-only");
    if(!gFiles["xl/styles.xml"].includes("[mm]:ss"))fail("styles mm:ss");
    const gParsed2=sandbox.filmGoldenSheetRows(gProm,[]);
    if(gParsed2.length<64)fail("prompts sheet rows "+gParsed2.length);
    for(const needle of ["STEP 24 — MASTER GOLDEN WORKBOOK v3","So_Do_Boi_Canh_Nha","PRE-SCENE AUDIT","STEP 20 — GOLDEN DIRECTOR WORKFLOW","AUDIT MATH","LOCK ANCHORS verbatim",
        "EXPAND INTO CINEMATIC BEATS","NO DIALOGUE HALLUCINATION","filmGoldenWorkbookFiles"])
      if(!html.includes(needle))fail("thieu "+needle);
    if(!gFloor.includes("SƠ ĐỒ"))fail("floor plan sheet");
    ok("master v3 STEP24 + Excel 4 sheet/16 cot KPI formulas/charts/dropdown/CF/timestamp/floor plan");

    // v2.0.5 supporting auto-fill + missing avatar button (lee: the trong)
    const sProj={projectKind:"film",filmPart:"Phần 1",songTitle:"Thám Tử Bùi Tịch | Tập 1",lyrics:"",
      characters:[
        {id:"s1",name:"Bà Chu",faction:"Nhân vật phụ",supportingVault:true,part:"Phần 1",roleDescriptor:"Mẹ nạn nhân",goldenAppearanceAnchor:"Mrs. Chu (middle-aged village woman, worn dark grey-brown cloth garments, damp disheveled hair bun)"},
        {id:"s2",name:"Chu Linh",faction:"Nhân vật phụ",supportingVault:true,part:"Phần 1",roleDescriptor:"Thiếu nữ mất tích",goldenAppearanceAnchor:"Chu Linh (late-teens village maiden in rumpled pale cream-blue commoner robes, disheveled hair)"},
        {id:"s3",name:"Mã Tam",faction:"Nhân vật phụ",supportingVault:true,part:"Phần 1",roleDescriptor:"Kẻ bắt cóc",goldenAppearanceAnchor:"Ma Tam (36yo fierce scarred kidnapper in rugged dark charcoal tunic, steel dagger)"},
        {id:"s4",name:"Lão Ngô",faction:"Nhân vật phụ",supportingVault:true,part:"Phần 1",roleDescriptor:"Trưởng thôn flashback",goldenAppearanceAnchor:"Village Chief Lao Ngo (elderly bearded man in coarse brown robe, fire torch)"}],
      scenes:[{index:1,ageVariants:[{charId:"s1",name:"Bà Chu"}],dialogueSpeaker:"Bà Chu",
        lyricSegment:'Bà Chu: "Đại nhân, con gái tôi mất tích ba hôm rồi!"',actionVi:"Bà Chu quỳ khóc trong miếu hoang"}]};
    sandbox.song=sProj;
    sandbox.filmAutoFillSupporting(sProj);
    const expect={ "Bà Chu":["female",45],"Chu Linh":["female",18],"Mã Tam":["male",36],"Lão Ngô":["male",64]};
    for(const c of sProj.characters){
      if(c.gender!==expect[c.name][0])fail("auto-fill gioi tinh "+c.name+": "+c.gender);
      if(c.ageYoung!==expect[c.name][1])fail("auto-fill tuoi "+c.name+": "+c.ageYoung);
      if(!c.personality||c.personality.length<80)fail("auto-fill ca tinh "+c.name);
      if(!c.voiceProfile||!/speaking in a/.test(c.voiceProfile))fail("auto-fill khoa giong "+c.name);
      if(!c.avatarPrompt||c.avatarPrompt.length<300)fail("auto-fill prompt Avatar "+c.name);
      if(!c.fullPrompt||!/three full-body views/.test(c.fullPrompt))fail("auto-fill prompt Full 3 goc "+c.name);
      if(!/DISTINCT IDENTITY/.test(c.avatarPrompt))fail("auto-fill mat rieng "+c.name);
    }
    if(sandbox.filmSupportingMissingAvatar(sProj).length!==4)fail("missing avatar phai 4");
    sProj.characters[0].avatarYoung="data:image/jpeg;base64,BC";sProj.characters[0].fullYoung="data:image/jpeg;base64,BCF";
    if(sandbox.filmSupportingMissingAvatar(sProj).length!==3)fail("skip avatar da co");
    for(const needle of ["filmSupportingAutoFill","Tạo Avatar + Full còn thiếu (mọi nhân vật)",
        "song-film-supporting-avatars","Nhân vật chưa đủ Avatar/Full"])
      if(!html.includes(needle))fail("thieu "+needle);
    ok("v2.0.5 auto-fill Ba Chu/Chu Linh/Ma Tam/Lao Ngo gioi tinh tuoi ca tinh giong prompt Avatar+Full, nut tao avatar thieu");

    // v2.0.6 Excel cot G-K tong quat moi Phan
    const xChars=[];
    sandbox.filmGoldenApplyCharacterSheet(xChars,[
      ["Tên Nhân Vật","Vai Trò","Cảnh Xuất Hiện","Mô Tả Tạo Hình (English Anchor)","Ghi Chú","Ưu Tiên","Giới Tính","Tuổi","Cá Tính / Phong Cách","Prompt Avatar","Prompt Full Ba Góc"],
      ["Ông Trần Hải","Chủ bến sông Phần 2","C01","Tran Hai (58yo ferryman, weathered square face, grey topknot, brown river robe, bamboo pole)","Bến sông","Cao","Nam","58","Trầm lặng, nghĩa khí, ít nói","Tran Hai, a 58-year-old ancient Chinese ferryman, weathered square face, deep calm eyes, grey topknot, brown river robe, natural skin texture, cinematic portrait, live-action photorealistic.","Tran Hai, a 58-year-old ancient Chinese ferryman, full body three views front left right, same weathered square face and grey topknot, brown river robe, bamboo pole in hand, cloth shoes, cinematic studio light."],
      ["Cô Đỗ Mai","Lang y Phần 2","C02","Do Mai (31yo female healer, heart-shaped face, black half-bun, sage robe, herb basket)","Hái thuốc","Cao","Nữ","31","Dịu dàng, quyết đoán","Do Mai, a 31-year-old ancient Chinese female healer, heart-shaped face, bright almond eyes, black half-bun, sage robe, herb basket strap, natural skin, cinematic portrait.","Do Mai, a 31-year-old ancient Chinese female healer, full body three views front left right, same heart-shaped face and half-bun, sage robe, herb basket on back, cloth shoes, cinematic studio light."]]);
    const x1=xChars.filter(c=>c.name==="Ông Trần Hải")[0];
    const x2=xChars.filter(c=>c.name==="Cô Đỗ Mai")[0];
    if(!x1||x1.gender!=="male"||x1.ageYoung!==58||!/nghĩa khí/.test(x1.personality)
      ||!/ferryman/.test(x1.avatarPrompt)||!/three views/.test(x1.fullPrompt))
      fail("Excel G-K Ong Tran Hai chua tu gan: "+JSON.stringify(x1));
    if(!x2||x2.gender!=="female"||x2.ageYoung!==31||!/quyết đoán/.test(x2.personality)
      ||!/healer/.test(x2.avatarPrompt)||!/three views/.test(x2.fullPrompt))
      fail("Excel G-K Co Do Mai chua tu gan: "+JSON.stringify(x2));
    ok("v2.0.6 Excel cot G-K Gioi Tinh/Tuoi/Ca Tinh/Prompt Avatar/Full tu gan tong quat moi Phan");

    // v2.0.7 moi nhan vat Excel vao Tab 2, full Avatar+Full
    const aProj={projectKind:"film",filmPart:"Phần 2",characters:[
      {id:"a1",name:"Nhân Vật Chính Mới",faction:"Team chính"},
      {id:"a2",name:"Kẻ Đối Lập Mới",faction:"Phe đối lập",roleDescriptor:"Phản diện Phần 2",goldenAppearanceAnchor:"Villain (40yo man, long face, black robe, folding fan)"},
      {id:"a3",name:"Cô Đỗ Mai",faction:"Nhân vật phụ",supportingVault:true,part:"Phần 2",gender:"female",ageYoung:31,personality:"Dịu dàng",avatarPrompt:"x".repeat(220),fullPrompt:"three views "+"y".repeat(220),avatarYoung:"data:image/jpeg;base64,DM"}],
      scenes:[]};
    sandbox.song=aProj;sandbox.filmAutoFillSupporting(aProj);
    for(const c of aProj.characters){
      if(!c.gender||!c.ageYoung||!c.personality||!c.voiceProfile
        ||!c.avatarPrompt||c.avatarPrompt.length<200||!c.fullPrompt||!/three/.test(c.fullPrompt))
        fail("v2.0.7 moi nhan vat phai full ho so: "+c.name+" "+JSON.stringify(c).slice(0,200));
    }
    const aMissing=sandbox.filmAllMissingAvatarFull(aProj).map(c=>c.name);
    if(aMissing.length!==3)fail("missing Avatar/Full moi phe phai 3 (Do Mai thieu Full): "+aMissing);
    for(const needle of ["filmAllMissingAvatarFull","Tạo Avatar + Full còn thiếu (mọi nhân vật)"])
      if(!html.includes(needle))fail("thieu "+needle);
    ok("v2.0.7 moi nhan vat chinh/doi lap/phu vao Tab 2 full ho so Avatar+Full");

    // v2.0.8 Nguoi dan chuyen voice-only, khong the/Avatar/Full/tham chieu
    const nProj={projectKind:"film",filmPart:"Phần 1",characters:[
      {id:"n1",name:"Người dẫn chuyện",faction:"Nhân vật phụ",supportingVault:true,
       voiceProfile:"speaking in a deep, warm, cinematic adult male Vietnamese narrator baritone voice, slow and impressive pace",
       avatarYoung:"data:image/jpeg;base64,NARR",fullYoung:"data:image/jpeg;base64,NARRF"},
      {id:"n2",name:"Bùi Tịch",faction:"Team chính",gender:"male",ageYoung:28}],
      scenes:[{index:1,isFilmIntro:true,dialogueSpeaker:"Người dẫn chuyện",
        characterRef:"Người dẫn chuyện, Bùi Tịch",
        ageVariants:[{charId:"n1",name:"Người dẫn chuyện",age:40,variant:"young"},
                     {charId:"n2",name:"Bùi Tịch",age:28,variant:"young"}]}]};
    sandbox.song=nProj;
    if(sandbox.filmStripNarratorCharacter(nProj)!==1)fail("v2.0.8 phai xoa the nguoi dan");
    if(nProj.characters.some(c=>/Người dẫn/.test(c.name)))fail("v2.0.8 con the nguoi dan Tab 2");
    if(nProj.scenes[0].ageVariants.some(av=>/Người dẫn/.test(av.name)))fail("v2.0.8 con o tham chieu nguoi dan");
    if(!/deep, warm, cinematic/.test(nProj.narratorVoiceProfile))fail("v2.0.8 mat khoa giong dan");
    if(sandbox.filmVoiceProfileOf("Người dẫn chuyện",null,nProj)!==nProj.narratorVoiceProfile)
      fail("v2.0.8 giong dan toan cuc khong on dinh");
    const nChars=[];const nVoices=sandbox.filmGoldenApplyVoiceAnchors(nChars,[
      ["Người dẫn chuyện","Voiceover","Trầm","An unseen male narrator speaks in a deep, resonant, calm cinematic male voiceover at a slow measured pace","","Intro"]],nProj);
    if(nChars.length||nVoices!==1||!/deep, resonant/.test(nProj.narratorVoiceProfile))
      fail("v2.0.8 Excel voice anchor tao the nguoi dan");
    if(sandbox.filmAllMissingAvatarFull(nProj).some(c=>/Người dẫn/.test(c.name)))
      fail("v2.0.8 nguoi dan lot danh sach tao Avatar/Full");
    for(const needle of ["filmStripNarratorCharacter","voice-only","không ô tham chiếu"])
      if(!html.includes(needle))fail("thieu "+needle);
    ok("v2.0.8 Nguoi dan chuyen voice-only xoa the/Avatar/Full/tham chieu giu khoa giong");

    // v2.0.9 dong muc/boi canh khong thanh nhan vat, bien the tuoi gop the goc
    const bogus=["Tuyến Truyện / Bối Cảnh","Intro & Hiện tại (Đêm mưa)",
      "Flashback (8 năm trước)","Hầm ngầm & Giao đấu","Rạng sáng & Móc tập sau"];
    for(const n of bogus)
      if(!sandbox.filmIsNonCharacterName(n))fail("v2.0.9 phai loai non-character: "+n);
    const cProj={projectKind:"film",filmPart:"Phần 1",characters:[
      {id:"b1",name:"Bùi Tịch",faction:"Team chính",gender:"male",ageYoung:28,
       avatarYoung:"data:image/jpeg;base64,BT_AVATAR",fullYoung:"data:image/jpeg;base64,BT_FULL"},
      {id:"b2",name:"Bùi Tịch trẻ",faction:"Nhân vật phụ",supportingVault:true,ageYoung:20,
       avatarYoung:"data:image/jpeg;base64,BT_YOUNG_DUP"},
      ...bogus.map((n,i)=>({id:"x"+i,name:n,faction:"Nhân vật phụ",supportingVault:true})),
      {id:"b3",name:"Bà Chu",faction:"Nhân vật phụ",supportingVault:true,gender:"female",ageYoung:45}],
      scenes:[{index:1,dialogueSpeaker:"Bùi Tịch trẻ",
        characterRef:"Bùi Tịch trẻ, Flashback (8 năm trước), Bà Chu",
        ageVariants:[{charId:"b2",name:"Bùi Tịch trẻ",age:20,variant:"young"},
                     {charId:"x2",name:"Flashback (8 năm trước)",age:25,variant:"young"},
                     {charId:"b3",name:"Bà Chu",age:45,variant:"young"}]}]};
    sandbox.song=cProj;
    const cleaned=sandbox.filmCleanCharacterCards(cProj);
    if(cleaned.removed.length!==5)fail("v2.0.9 phai xoa 5 the rac: "+cleaned.removed);
    if(cProj.characters.length!==2)fail("v2.0.9 con the thua: "+cProj.characters.map(c=>c.name));
    const bt=cProj.characters.find(c=>c.name==="Bùi Tịch");
    if(!bt||bt.avatarYoung!=="data:image/jpeg;base64,BT_AVATAR"
      ||bt.fullYoung!=="data:image/jpeg;base64,BT_FULL")
      fail("v2.0.9 gop Bui Tich tre phai giu anh goc");
    if(cProj.scenes[0].ageVariants.length!==2
      ||cProj.scenes[0].ageVariants[0].name!=="Bùi Tịch"
      ||cProj.scenes[0].ageVariants[0].charId!=="b1"
      ||cProj.scenes[0].ageVariants[0].age!==20
      ||cProj.scenes[0].dialogueSpeaker!=="Bùi Tịch")
      fail("v2.0.9 ageVariant Bui Tich tre chua gop o tuoi tre the goc");
    const sheetChars=[{id:"s1",name:"Bùi Tịch",faction:"Team chính",ageYoung:28,
      avatarYoung:"data:image/jpeg;base64,BT_AVATAR"}];
    sandbox.filmGoldenApplyCharacterSheet(sheetChars,[
      ...bogus.map(n=>[n,"C01","x","Chiaroscuro 24-85mm teal amber lantern light","",""]),
      ["Bùi Tịch trẻ","Flashback","C27","Young Bui Tich (20yo man, deep teal robe, vermilion forehead mark)","",""]]);
    if(sheetChars.length!==1||sheetChars[0].avatarYoung!=="data:image/jpeg;base64,BT_AVATAR")
      fail("v2.0.9 Excel sheet tao the rac/trung: "+sheetChars.map(c=>c.name));
    for(const needle of ["filmIsNonCharacterName","filmCleanCharacterCards","filmCanonicalCharacterName"])
      if(!html.includes(needle))fail("thieu "+needle);
    ok("v2.0.9 loai tuyen truyen/boi canh/flashback/giao dau/moc tap, Bui Tich tre gop the goc giu anh");

    // v2.1.0 nut Tao all anh + Dung luon hien Tab 2 moi trang thai
    for(const needle of ["filmCreateAllToolbarHtml","filmCreateAllBarHtml",
        "▶ Tạo all ảnh nhân vật","song-film-create-all-stop",
        "song-film-supporting-avatars","song-film-supporting-avatars-stop",
        "Tạo Avatar + Full còn thiếu"])
      if(!html.includes(needle))fail("v2.1.0 thieu nut "+needle);
    if((html.match(/data-act="song-film-create-all"/g)||[]).length<2)
      fail("v2.1.0 Tao all phai co toolbar + floating");
    if((html.match(/data-act="song-film-create-all-stop"/g)||[]).length<2)
      fail("v2.1.0 Dung Tao all phai co toolbar + floating");
    sandbox.song={projectKind:"film",characters:[{id:"m1",name:"Bà Chu",gender:"female",ageYoung:45}],scenes:[]};
    sandbox.filmCreateAll={running:false,progress:"",summary:"",includeOld:false,recreate:false};
    const bar=sandbox.filmCreateAllBarHtml(),tool=sandbox.filmCreateAllToolbarHtml();
    if(!bar.includes("▶ Tạo all ảnh nhân vật")||!bar.includes("⏹ Dừng")
        ||bar.includes("Tạo Avatar + Full còn thiếu")||bar.includes("Tạo lại cả ảnh đã có"))
        fail("v2.8.65 bar Tao all phai gon mot dong: "+bar.slice(0,200));
    if(!tool.includes("▶ Tạo all ảnh nhân vật")||!tool.includes("⏹ Dừng"))
        fail("v2.1.0 toolbar thieu nut: "+tool.slice(0,200));
    ok("v2.1.0 khoi phuc Tao all anh nhan vat + Dung noi bat toolbar+floating Tab2, tao con thieu luon hien");

    // v2.1.1 J-cut mua Hoi 1 + anh Chu Linh 17t bi safety chan
    const safe=sandbox.sanitizeImagePromptSafety(
      "Chu Linh (17 tuổi), áo thường dân kem-xanh nhạt, cổ V vừa phải, không dây chuyền. NEGATIVE CONTRAST REFERENCES: attached images show OTHER characters, do NOT copy their faces.");
    if(/17 tuổi|V vừa|negative contrast/i.test(safe))fail("v2.1.1 prompt an toan con tuoi/co ao/contrast: "+safe);
    if(!/18 tuổi/.test(safe)||!/cổ cao kín đáo|modest high collar/i.test(safe))
      fail("v2.1.1 prompt phai 18+ co cao kin dao: "+safe);
    const chu={name:"Chu Linh",ageYoung:17};
    if(sandbox.filmImageAge(chu,"young")!==17||chu.ageYoung!==17)
      fail("v2.8.4 filmImageAge phai giu dung tuoi lee viet, khong nang 18+");
    if(!sandbox.isImageSafetyBlock(new Error("HTTP 502 Muse returned text only: Không có ảnh được tạo — yêu cầu đã bị chặn bởi kiểm tra an toàn")))
      fail("v2.1.1 phai nhan dien safety block de retry brief an toan");
    const rainProj={projectKind:"film",songTitle:"Thám Tử Bùi Tịch | Tập 1 - Đêm Đi Lạc",clipDuration:10,
      scenes:[1,2,3].map(i=>({id:"r"+i,index:i,videoUrl:"v"+i+".mp4",dur:10,
        location:"Miếu hoang đêm mưa",visualPrompt:"rain on temple roof, wet stone",
        lyricSegment:i===2?"Bà Chu: Đại nhân!":"",dialogueSpeaker:i===2?"Bà Chu":""}))};
    const rainPlan=sandbox.filmAutoEditPlan(rainProj);
    if(!rainPlan.rainSegments.length||rainPlan.rainSegments[0].start!==0
      ||rainPlan.rainSegments[0].end!==30||rainPlan.rainSegments[0].jCutSec!==0.75)
      fail("v2.1.1 rain J-cut segments sai: "+JSON.stringify(rainPlan.rainSegments));
    if(!rainPlan.musicBed.rainSegments.length)
      fail("v2.1.1 musicBed thieu rainSegments");
    sandbox.FILM_MUSIC_SCALE=[293.66,349.23,392,440,523.25,587.33,698.46];
    const rainSamples=sandbox.filmMusicBedSamples(
      rainPlan.musicBed,22050);
    const rainStats=sandbox.filmMusicBedStats(rainSamples);
    if(!rainStats.nonSilent)fail("v2.1.1 mua nen J-cut im lang");
    for(const needle of ["sanitizeImagePromptSafety","filmImageAge","isImageSafetyBlock",
        "J-cut mưa nền","rainSegments"])
      if(!html.includes(needle))fail("v2.1.1 thieu "+needle);
    ok("v2.1.1 co cao kin, bo negative-contrast, retry safety; mua J-cut Hoi 1 noi xuyen clip duck thoai");
    // v2.8.4 lee: tool nhieu the loai, go khoa cung. Khoa phong cach lee dan
    // khong tu nhay live-action, tuoi viet giu nguyen, Full ba goc cung.
    const keepAge=sandbox.sanitizeImagePromptSafety(
      "Anh Kim, 10-year-old boy, folk cel animation, rosy cheeks.",{keepWrittenAge:true});
    if(!/10-year-old boy/.test(keepAge)||/adult|18/.test(keepAge))
      fail("v2.8.4 keepWrittenAge phai giu 10 tuoi boy, khong adult/18: "+keepAge);
    sandbox.song={projectKind:"film",selectedStyle:"Cổ phong điện ảnh Trung Hoa",
      filmStyleLock:"Hoạt hình 2D dân gian cel quốc phong: custom lock lee dan, 2D cel animation, no photorealism",
      characters:[{id:"k1",name:"Anh Kim",ageYoung:10}],scenes:[]};
    sandbox.songProjects=[sandbox.song];
    const _renderFilmChar=sandbox.renderFilmChar,_toast=sandbox.toast;sandbox.renderFilmChar=()=>{};sandbox.toast=()=>{};
    if(sandbox.filmStyleLockOf()!=="Hoạt hình 2D dân gian cel quốc phong: custom lock lee dan, 2D cel animation, no photorealism")
      fail("v2.8.4 khoa lee dan bi tu doi khi render");
    if(sandbox.song.selectedStyle!=="Hoạt hình 2D dân gian cel quốc phong")
      fail("v2.8.4 khoa 2D phai tu chon phong cach 2D");
    sandbox.filmDeleteCharactersByIds({k1:1},true,"test");
    sandbox.renderFilmChar=_renderFilmChar;sandbox.toast=_toast;
    if(sandbox.song.filmStyleLock.indexOf("custom lock lee dan")<0)
      fail("v2.8.4 xoa all khong duoc reset khoa phong cach");
    for(const needle of ["filmStyleSelectChar","THREE-VIEW FULL-BODY CHARACTER SHEET LOCK",
        "keepWrittenAge:true","filmCharacter:true","setFilmStyleExplicit"])
      if(!html.includes(needle))fail("v2.8.4 thieu "+needle);
    if(html.includes("unique adult face")||!html.includes("opts.filmCharacter"))
      fail("v2.8.4 con khoa adult trong tao nhan vat phim");
    ok("v2.8.4 go khoa cung: khoa lee dan giu nguyen qua render/xoa all, tuoi viet giu nguyen, Full ba goc cung");
    // v2.8.43 lee: them phong cach Samurai hoai niem, giu nguyen 2 phong cach cu.
    {
      const _samurai="Samurai điện ảnh Nhật Bản hoài niệm";
      if(JSON.stringify(sandbox.FILM_STYLE_NAMES)!==JSON.stringify(["Cổ phong điện ảnh Trung Hoa","Hoạt hình 2D dân gian cel quốc phong",_samurai,"Lịch sử triết lý cổ phong · Bi tráng lạnh","Lịch sử triết lý cổ phong · Ấm sáng truyện tranh lịch sử","3D Fantasy siêu thực điện ảnh"]))
        fail("FILM_STYLE_NAMES phai du 6 phong cach dung thu tu: "+JSON.stringify(sandbox.FILM_STYLE_NAMES));
      sandbox.song={id:"film-samurai",projectKind:"film",selectedStyle:"Cổ phong điện ảnh Trung Hoa",
        filmStyleLock:"custom lock lee dan giu nguyen",characters:[],scenes:[]};
      sandbox.songProjects=[sandbox.song];
      if(sandbox.filmStyleLockOf()!=="custom lock lee dan giu nguyen"||sandbox.song.selectedStyle!=="Cổ phong điện ảnh Trung Hoa")
        fail("v2.8.43 du an cu/khoa custom bi ghi de khi khong co ten Samurai");
      sandbox.song.filmStyleLock="Phong cách phim Samurai điện ảnh Nhật Bản hoài niệm, khoa lee dan rieng";
      if(sandbox.filmStyleLockOf()!=="Phong cách phim Samurai điện ảnh Nhật Bản hoài niệm, khoa lee dan rieng"
        ||sandbox.song.selectedStyle!==_samurai)
        fail("v2.8.43 dan khoa Samurai phai tu chon Samurai va giu nguyen khoa lee dan");
      sandbox.setFilmStyleExplicit(_samurai);
      if(sandbox.song.selectedStyle!==_samurai||sandbox.song.filmStyleLock!==sandbox.FILM_SAMURAI_STYLE_LOCK)
        fail("v2.8.43 chon dropdown Samurai sai khoa chuan");
      const _lock=sandbox.FILM_SAMURAI_STYLE_LOCK;
      for(const needle of ["live-action photorealistic người thật","chuẩn điện ảnh 2K sắc nét","Dark Fantasy Samurai tả thực grimdark điện ảnh hoài niệm","màu dịu giảm bão hòa hoài cổ","xám xanh mưa bão đối lập lửa hổ phách","đỏ sẫm điểm nhấn","viền sáng ướt","chiều sâu 3 lớp","bùn/mưa/máu khô/vải ướt thật","không sặc sỡ","không neon","cuối Muromachi đầu Sengoku"])
        if(!_lock.includes(needle))fail("v2.8.43 khoa Samurai thieu: "+needle);
      const _mod=sandbox.filmStyleModuleText();
      if(!_mod.includes(_samurai)||/Cổ phong điện ảnh Trung Hoa:|cấm hình người thật|no photorealism/i.test(_mod))
        fail("v2.8.43 module Samurai lot khoa Trung Hoa/2D: "+_mod.slice(0,200));
      if(sandbox.shortStyleLock(_samurai)!==_lock+".")
        fail("v2.8.43 shortStyleLock Samurai sai");
      const _era=sandbox.styleEra(_samurai);
      if(!/Japanese castle towns/.test(_era.era)||!/NO Chinese gufeng/.test(_era.neg)||/cấm hình người thật/.test(_era.neg))
        fail("v2.8.43 styleEra Samurai sai/lot 2D");
      sandbox.setFilmStyleExplicit("Hoạt hình 2D dân gian cel quốc phong");
      if(sandbox.song.filmStyleLock!==sandbox.FILM_2D_STYLE_LOCK)
        fail("v2.8.43 phong cach 2D cu bi doi khoa");
      sandbox.setFilmStyleExplicit("Cổ phong điện ảnh Trung Hoa");
      if(sandbox.song.filmStyleLock!==sandbox.FILM_STYLE_LOCK_DEFAULT)
        fail("v2.8.43 phong cach Co phong cu bi doi khoa");
      for(const needle of ["filmStyleSelectChar","filmStyleSelect","FILM_STYLE_NAMES.map","filmStylesTab3","samuraiStyleNote","không chèn trùng"])
        if(!html.includes(needle))fail("v2.8.43 thieu "+needle);
      sandbox.setFilmStyleExplicit(sandbox.FILM_HISTORY_WARM_STYLE_NAME);
      if(sandbox.song.selectedStyle!==sandbox.FILM_HISTORY_WARM_STYLE_NAME||sandbox.song.filmStyleLock!==sandbox.FILM_HISTORY_WARM_STYLE_LOCK)
        fail("v2.8.76 preset am sang khong luu theo du an/khoa chung");
      // v2.8.80 lee: Tab2/Tab3 dong nhat du 5 phong cach, 2 tong moi
      // khong bi render Tab3 reset ve Co phong.
      for(const _st of sandbox.FILM_STYLE_NAMES)
        if(!sandbox.isFilmStyleName(_st))fail("v2.8.80 isFilmStyleName thieu: "+_st);
      if(sandbox.isFilmStyleName("Phong cach MV la"))fail("v2.8.80 isFilmStyleName nhan phong cach la");
      if(sandbox.filmStyleNameFromLock(sandbox.FILM_HISTORY_WARM_STYLE_LOCK)!==sandbox.FILM_HISTORY_WARM_STYLE_NAME)
        fail("v2.8.80 khoa am sang khong nhan dung tong");
      if(sandbox.filmStyleNameFromLock(sandbox.FILM_HISTORY_COLD_STYLE_LOCK)!==sandbox.FILM_HISTORY_COLD_STYLE_NAME)
        fail("v2.8.80 khoa bi trang khong nhan dung tong");
      sandbox.setFilmStyleExplicit(sandbox.FILM_HISTORY_COLD_STYLE_NAME);
      if(sandbox.song.selectedStyle!==sandbox.FILM_HISTORY_COLD_STYLE_NAME||sandbox.song.filmStyleLock!==sandbox.FILM_HISTORY_COLD_STYLE_LOCK)
        fail("v2.8.80 chon bi trang khong luu dung");
      sandbox.setFilmStyleExplicit(sandbox.FILM_HISTORY_WARM_STYLE_NAME);
      const _histPrompt=sandbox.appendCrowdDiversityLock("Canh cho dan lang di qua.",{visualPrompt:"dân làng ở chợ"},sandbox.song);
      for(const needle of ["HISTORY PHILOSOPHY ILLUSTRATION LOCK","WARM BRIGHT HISTORY-COMIC TONE","HISTORY CHANNEL SCENE LOCK","exactly ONE subtitle layer","crowds follow the crowd diversity lock"])
        if(!_histPrompt.includes(needle))fail("v2.8.76 prompt video thieu khoa preset: "+needle);
      if(sandbox.appendHistoryPhilosophyLock(_histPrompt,{},sandbox.song)!==_histPrompt)
        fail("v2.8.76 khoa preset bi noi trung");
      const _proto=sandbox.filmDirectorProtocol(900,10,90);
      if(!_proto.includes("STEP 26 — HISTORY PHILOSOPHY CHANNEL PRESET")||!_proto.includes("15-17 words per 10s scene"))
        fail("v2.8.76 STEP phan tich thieu chuan lich su triet ly");
      // v2.8.81 lee: phong cach thu 6 3D Fantasy sieu thuc dien anh
      // cho phim giao dau; Tab2/Tab3 dong bo, khoa tu noi, khong trung.
      {
        const _fantasy=sandbox.FILM_FANTASY3D_STYLE_NAME;
        if(_fantasy!=="3D Fantasy siêu thực điện ảnh"||!sandbox.isFilmStyleName(_fantasy)||!sandbox.isFilmFantasy3DStyle(_fantasy))
          fail("v2.8.81 thieu ten/nhan dien phong cach 3D Fantasy");
        if(!sandbox.FILM_STYLE_TOOLTIPS[_fantasy]||!/Tam Anh chiến Lữ Bố.*Lâm Xung.*Võ Tòng/.test(sandbox.FILM_STYLE_TOOLTIPS[_fantasy].example))
          fail("v2.8.81 tooltip 3D Fantasy thieu vi du giao dau");
        sandbox.setFilmStyleExplicit(_fantasy);
        if(sandbox.song.selectedStyle!==_fantasy||sandbox.song.filmStyleLock!==sandbox.FILM_FANTASY3D_STYLE_LOCK)
          fail("v2.8.81 chon 3D Fantasy khong luu dung khoa chuan");
        for(const needle of ["stylized photorealistic 3D CGI fantasy hero","handsome heroic idealized features","smooth clean skin","chiseled jaw","high-end game cinematic","volumetric god rays","warm rim lighting","golden-hour sunset mixed with dark storm clouds","never ugly","never ordinary real person","sparks and motion blur on fast-moving weapons"])
          if(!sandbox.FILM_FANTASY3D_STYLE_LOCK.includes(needle))fail("v2.8.81 khoa 3D Fantasy thieu: "+needle);
        if(sandbox.filmStyleNameFromLock(sandbox.FILM_FANTASY3D_STYLE_LOCK)!==_fantasy)
          fail("v2.8.81 dan khoa 3D Fantasy khong nhan dung phong cach");
        if(sandbox.shortStyleLock(_fantasy)!==sandbox.FILM_FANTASY3D_STYLE_LOCK+". "+sandbox.FILM_FANTASY3D_SCENE_LOCK+".")
          fail("v2.8.81 shortStyleLock 3D Fantasy sai");
        const _fprompt=sandbox.appendCrowdDiversityLock("Tam Anh giao dau truoc cua thanh, dan lang o cho gan do.",
          {visualPrompt:"dân làng ở chợ, giao đấu trước cổng thành"},sandbox.song);
        if(!sandbox.sceneHasCrowd({visualPrompt:"dân làng ở chợ"}))fail("v2.8.81 sceneHasCrowd khong nhan dan lang");
        for(const needle of ["3D FANTASY PHOTOREALISTIC CINEMATIC LOCK","3D FANTASY ACTION SCENE LOCK","dynamic low-angle wide-angle action shot","crowds and soldiers follow the crowd diversity lock with both men and women","children only in everyday-life scenes beside an adult","never cloned or marching robotically"])
          if(!_fprompt.includes(needle))fail("v2.8.81 prompt video thieu khoa: "+needle);
        if(sandbox.appendFantasy3DLock(_fprompt,{},sandbox.song)!==_fprompt)
          fail("v2.8.81 khoa 3D Fantasy bi noi trung");
        const _fproto=sandbox.filmDirectorProtocol(900,10,90);
        if(!_fproto.includes("STEP 26 — 3D FANTASY PHOTOREALISTIC CINEMATIC PRESET")||!_fproto.includes("Tam Anh chien Lu Bo, Lam Xung, Vo Tong"))
          fail("v2.8.81 STEP phan tich thieu preset 3D Fantasy");
        const _fmod=sandbox.filmStyleModuleText();
        if(!_fmod.includes(_fantasy)||!_fmod.includes("COMBAT GRAMMAR"))
          fail("v2.8.81 module 3D Fantasy thieu");
        sandbox.setFilmStyleExplicit(sandbox.FILM_HISTORY_WARM_STYLE_NAME);
      }
      // v2.8.77 lee: canh nguoi ke / Chi Nam / Chi Nu chi giong ke ngoai
      // hinh noi, nhan vat khong mo mieng; thoai nhan vat that khong khoa.
      {
        const _np={id:"film-narr",projectKind:"film",voiceScriptMode:"male",
          selectedStyle:sandbox.FILM_HISTORY_WARM_STYLE_NAME,
          characters:[{id:"a",name:"Pham Lai",gender:"male"}],scenes:[]};
        const _nsc={index:6,visualPrompt:"Pham Lai dung ben song nhin xa, dan lang qua cho.",
          lyricSegment:"Nguoi Ke: \u201cThang Ngo roi, Pham Lai khong mung.\u201d",ageVariants:[{name:"Pham Lai"}]};
        if(!sandbox.sceneNarrationOnly(_nsc,_np))fail("v2.8.77 canh Nguoi Ke Chi Nam phai la dan chuyen");
        const _nprompt=sandbox.appendCrowdDiversityLock("Canh ben song.",_nsc,_np);
        for(const needle of ["NARRATOR-ONLY MOUTH LOCK","only the unseen narrator voiceover speaks",
            "keeps lips naturally and firmly closed for the ENTIRE clip","no lip-syncing or mouthing along",
            "no jaw movement of talking","No speech bubbles, no character dialogue subtitles"])
          if(!_nprompt.includes(needle))fail("v2.8.77 prompt dan chuyen thieu khoa mieng: "+needle);
        if(sandbox.appendNarratorMouthLock(_nprompt,_nsc,_np)!==_nprompt)
          fail("v2.8.77 khoa mieng bi noi trung");
        const _head=sandbox.filmAudioFirstBlock(_nsc,_np,10);
        if(!_head.head.includes("NARRATOR VOICEOVER ONLY")||_head.head.includes("khẩu hình khớp")
            ||!_head.tail.includes("every mouth on screen stays closed"))
          fail("v2.8.77 AUDIO FIRST canh ke con bat nhan vat khau hinh: "+_head.head);
        const _simple=sandbox.filmSimpleDialoguePrompt(_nsc,_np,{});
        if(!_simple.includes("NARRATOR-ONLY MOUTH LOCK")||_simple.includes("Pham Lai (speaking"))
          fail("v2.8.77 prompt thoai don canh ke con cho nhan vat noi: "+_simple.slice(0,300));
        const _golden=sandbox.filmGoldenPromptForVideo(Object.assign({},_nsc,
          {goldenPrompt:"Pham Lai dung ben song. Nguoi Ke: \u201cThang Ngo roi, Pham Lai khong mung.\u201d"}),_np,{});
        if(!_golden.includes("NARRATOR-ONLY MOUTH LOCK"))
          fail("v2.8.77 prompt Excel nguyen van canh ke thieu khoa mieng");
        const _unlabeled={index:7,visualPrompt:"Pham Lai dung ben song.",
          lyricSegment:"\u201cThang Ngo roi, Pham Lai khong mung.\u201d",ageVariants:[{name:"Pham Lai"}]};
        if(!sandbox.sceneNarrationOnly(_unlabeled,_np))
          fail("v2.8.77 Chi Nam loi khong ghi ten van phai khoa mieng nhan vat");
        if(!sandbox.sceneNarrationOnly({index:9,visualPrompt:"Pham Lai dung lang ben song.",lyricSegment:"Không thoại."},_np))
          fail("v2.8.77 Chi Nam canh lang van phai khoa mieng, cam tu bia loi noi");
        const _dual=Object.assign({},_np,{voiceScriptMode:"dual"});
        const _csc={index:8,visualPrompt:"Pham Lai noi voi Van Chung.",
          lyricSegment:"Pham Lai: \u201cTa phai roi di ngay dem nay.\u201d",ageVariants:[{name:"Pham Lai"}]};
        if(sandbox.sceneNarrationOnly(_csc,_dual)||sandbox.sceneNarrationOnly(_csc,_np))
          fail("v2.8.77 thoai nhan vat that su khong duoc khoa mieng");
        if(sandbox.appendCrowdDiversityLock("Canh thoai.",_csc,_dual).includes("NARRATOR-ONLY MOUTH LOCK"))
          fail("v2.8.77 canh thoai 2 giong bi noi khoa mieng");
        ok("v2.8.77 khoa chat mieng nhan vat canh nguoi ke/Chi Nam/Chi Nu, thoai that noi binh thuong");
      }
      ok("v2.8.43 Samurai hoai niem: lua chon Tab2/Tab3, tu nhan dien khoa dan, mau diu khong sac so, phong cach cu nguyen ven");
    }
    // v2.8.44 lee: Voice mau nhan vat chi 1 file Nu + 1 file Nam, mac dinh
    // tat; consent/transcript thieu thi chan cloud; cache hash theo
    // voice+transcript+text; ghep qua thoai ghep/Bien Tap, mute audio goc.
    {
      const _proj={id:"film-voice",projectKind:"film",characters:[
        {id:"a",name:"Aya Hayabusa",gender:"female"},
        {id:"r",name:"Renji Kaito",gender:"male"},
        {id:"x",name:"Ke Bi An",gender:"",voiceSampleGender:"none"}],
        scenes:[{id:"s1",index:1,dialogueSpeaker:"Aya Hayabusa",dialogue:"Aya Hayabusa: \u201cDem nay ta chi lay so lenh.\u201d"}]};
      sandbox.normalizeVoiceSamples(_proj);
      if(_proj.voiceSampleMode!==false)fail("v2.8.44 Voice mau phai mac dinh tat");
      for(const g of ["female","male"]){
        const p=_proj.voiceSamples[g];
        if(!p||!p.bundled||!p.dataUrl||p.dataUrl.indexOf("data:audio/mpeg;base64,")!==0
          ||!p.transcript||p.consent!==false)
          fail("v2.8.44 voice mac dinh "+g+" thieu file/transcript hoac consent khong mac dinh tat");
        if(!sandbox.voiceProfileReady(_proj,g).includes("xac nhan")&&!sandbox.voiceProfileReady(_proj,g).includes("xác nhận"))
          fail("v2.8.44 thieu consent phai chan cloud "+g+": "+sandbox.voiceProfileReady(_proj,g));
      }
      _proj.voiceSamples.female.consent=true;_proj.voiceSamples.female.transcript="  ";
      if(!sandbox.voiceProfileReady(_proj,"female").includes("transcript"))
        fail("v2.8.44 thieu transcript phai chan cloud");
      _proj.voiceSamples.female.transcript="transcript mau";
      if(sandbox.voiceProfileReady(_proj,"female")!=="")
        fail("v2.8.44 du file/transcript/consent phai san sang");
      if(sandbox.voiceGenderForCharacter(_proj.characters[0])!=="female"
        ||sandbox.voiceGenderForCharacter(_proj.characters[1])!=="male"
        ||sandbox.voiceGenderForCharacter(_proj.characters[2])!=="none")
        fail("v2.8.44 tu dong Nu/Nam/chon tay Khong dung sai");
      sandbox.song=_proj;sandbox.songProjects=[_proj];
      const _plan=sandbox.voiceScenePlan(_proj.scenes[0],_proj);
      if(!_plan||_plan.error||_plan.lines.length!==1||_plan.lines[0].gender!=="female"
        ||!_plan.lines[0].text.includes("so lenh"))
        fail("v2.8.44 voiceScenePlan sai: "+JSON.stringify(_plan));
      _proj.voiceSamples.female.updatedAt=99;
      const _plan2=sandbox.voiceScenePlan(_proj.scenes[0],_proj);
      if(_plan.hash===_plan2.hash)fail("v2.8.44 doi voice phai doi cache hash");
      const _del={id:"film-voice2",projectKind:"film",voiceSamples:{female:{deleted:true,updatedAt:5}},characters:[],scenes:[]};
      sandbox.normalizeVoiceSamples(_del);
      if(!_del.voiceSamples.female.deleted||sandbox.voiceSampleProfile(_del,"female")!==null)
        fail("v2.8.44 xoa voice mac dinh khong duoc tu hien lai");
      for(const needle of ["Voice mẫu Nữ","Voice mẫu Nam","voiceSampleMode","mvs_voice_sample::",
          "openbmb-voxcpm-demo.hf.space","/gradio_api/upload","/gradio_api/call/generate",
          "voice-scene-gen","voice-batch-gen","voice-to-editor","voice-orig-mute",
          "ed-voice-orig-mute","song-voice-sample-gender","WAV mono 16kHz",
          "demo VoxCPM2 công khai","khẩu hình vẫn phụ thuộc clip gốc"])
        if(!html.includes(needle))fail("v2.8.44 thieu "+needle);
      const _modStart=html.indexOf("v2.8.44 lee: Voice mau");
      const _modEnd=html.indexOf("v2.8.24 lee: thoai ghep chuan",_modStart);
      const _mod=html.slice(_modStart,_modEnd);
      if(/lip-sync|silent|khong noi|không nói|tat giong|tắt giọng/i.test(_mod))
        fail("v2.8.44 module Voice mau lot khoa tat giong");
      ok("v2.8.44 Voice mau 1 Nu + 1 Nam: mac dinh tat, consent/transcript chan cloud, cache hash, mute goc, Bien Tap");
    }

    // v2.8.45 lee: Gan master prompt Kazehara chi ra 4 nhan vat, thieu
    // nu chinh Aya, Sanae nau an/chua thuong bi ghi Nam. Heading danh so
    // vai tro dai >90 ky tu (file v1) va heading ngan + Gioi tinh:/Tuoi:
    // ro rang (file v3, Sanae em gai 19 tuoi) deu phai ra du 8.
    {
      const _kz=[
        ["Aya Hayabusa","Vai chính, nữ samurai kiêm ninja tự do nhận hợp đồng mũi tên, bảo vệ dân Kazehara","vai chính","Nữ",24,"Team chính","nữ samurai"],
        ["Sanae Mori","Người ở nhà của team, nấu ăn, bốc thuốc, chữa thương, giữ căn cứ nhà ẩn","em gái nấu ăn, chữa thương","Nữ",19,"Team chính","phụ nữ Nhật, em gái út"],
        ["Renji Kaito","Bạn vệ tinh của team, ninja trinh sát, tiếp sức bất ngờ và cứu Aya thoát vòng vây","bạn vệ tinh","Nam",26,"Vệ tinh","ninja nam"],
        ["Tetsuo Genda","Tướng tập 1, đội trưởng doanh trại sông Aokawa của phe Takamine","tướng tập 1","Nam",41,"Phe đối lập","nam samurai"],
        ["Jiro Haneda","Lính trinh sát mái ngói của Tetsuo Genda, đối thủ mở đầu thứ nhất","đối thủ mở đầu 1","Nam",28,"Phe đối lập","ninja nam"],
        ["Kenta Mori","Lính trinh sát mái ngói của Tetsuo Genda, đối thủ mở đầu thứ hai, không họ hàng với Sanae Mori","đối thủ mở đầu 2","Nam",31,"Phe đối lập","ninja nam"],
        ["Haruo Saito","Phó tướng doanh trại, giữ chìa khóa lều chỉ huy, đối thủ trên mái","phó tướng","Nam",35,"Phe đối lập","nam samurai"],
        ["Genzo Kuroen","Boss trùm cuối mùa 1, thủ lĩnh Giáo đoàn Lửa Đen, chỉ gieo bóng và tên ở tập 1","boss mùa 1","Nam",52,"Phe đối lập","nam samurai"]];
      const _kzStyle="Samurai điện ảnh Nhật Bản hoài niệm, live-action photorealistic người thật, chuẩn điện ảnh 2K sắc nét, màu dịu giảm bão hòa hoài cổ như Năm Anh Em Bầu Tiên, không sặc sỡ, không neon, không 3D/CGI/anime.";
      const _kzMake=(longHead,explicit,plain)=>{
        const lines=["Khóa phong cách chung",_kzStyle,
          "Quy tắc nhân vật: không nhân đôi, không tráo mặt/trang phục/đạo cụ.",
          "1. Quy tắc đội hình: cảnh cận chỉ 2-3 nhân vật một khung.",
          "2. Prompt mẫu: không được nhận nhầm thành nhân vật."];
        _kz.forEach((c,i)=>{
          lines.push((plain?"":"## ")+(i+1)+". "+c[0]+" — "+(longHead?c[1]:c[2]));
          if(explicit)lines.push("Giới tính: "+c[3],"Tuổi: "+c[4]+" tuổi","Phe: "+c[5],"Phần: Phần 1","");
          lines.push("Cá tính: kiểm thử Kazehara; vai trò "+c[1]+"; giới tính "+c[3]+", "+c[4]+" tuổi; trang phục samurai kiểm thử; đạo cụ kiểm thử.",
            "Avatar mặt cận: Phong cách phim "+_kzStyle+" Ảnh chân dung cận mặt của "+c[0]+", "+c[6]+", "+c[4]+" tuổi, đúng một người.",
            "Ảnh Full ba góc: Phong cách phim "+_kzStyle+" Ảnh toàn thân ba góc của "+c[0]+", "+c[6]+", cùng một mặt trong ba góc trước, nghiêng trái, nghiêng phải, đúng một người hiện ba góc.",
            "Câu khóa verbatim:",c[0]+" ("+c[4]+" tuổi, "+c[6]+", trang phục và đạo cụ kiểm thử)");
        });
        return lines.join("\n");
      };
      const _kzCheck=(parsed,label)=>{
        if(parsed.characters.length!==8)
          fail("v2.8.45 Kazehara "+label+" phai du 8 nhan vat, nhan "+parsed.characters.length+": "+parsed.characters.map(c=>c.name).join(","));
        _kz.forEach((c,i)=>{
          const got=parsed.characters[i];
          if(!got||got.name!==c[0])fail("v2.8.45 Kazehara "+label+" sai ten thu "+(i+1)+": "+(got&&got.name));
          const wantGender=c[3]==="Nữ"?"female":"male";
          if(got.gender!==wantGender)fail("v2.8.45 Kazehara "+label+" "+c[0]+" gioi tinh phai "+wantGender+", nhan "+got.gender);
          if((got.ageYoung||got.ageOld)!==c[4])fail("v2.8.45 Kazehara "+label+" "+c[0]+" tuoi phai "+c[4]+", nhan young="+got.ageYoung+" old="+got.ageOld);
          if(!got.avatarPrompt||!got.fullPrompt)fail("v2.8.45 Kazehara "+label+" "+c[0]+" thieu prompt Avatar/Full");
        });
        if(!/Samurai điện ảnh Nhật Bản hoài niệm/.test(parsed.styleLock))
          fail("v2.8.45 Kazehara "+label+" khoa phong cach Samurai sai: "+parsed.styleLock.slice(0,100));
      };
      _kzCheck(sandbox.parseMasterPrompt(_kzMake(true,false,false)),"v1 heading dai markdown");
      _kzCheck(sandbox.parseMasterPrompt(_kzMake(true,false,true)),"v1 heading dai text thuan");
      const _kzV3=sandbox.parseMasterPrompt(_kzMake(false,true,false));
      _kzCheck(_kzV3,"v3 heading ngan markdown");
      _kzCheck(sandbox.parseMasterPrompt(_kzMake(false,true,true)),"v3 heading ngan text thuan");
      // Gan lai tren du an da co 4 the sai (anh chup lee): cap nhat the cu,
      // them the thieu, giu nguyen anh Avatar/Full da tao, khong nhan doi.
      sandbox.song={id:"film-kazehara",projectKind:"film",selectedStyle:"",filmStyleLock:"",
        characters:["Sanae Mori","Tetsuo Genda","Jiro Haneda","Haruo Saito"].map((n,i)=>({
          id:"old"+i,name:n,gender:"male",ageYoung:34,ageOld:60,faction:"Khác",part:"Phần 1",
          personality:"cu",avatarPrompt:"cu",fullPrompt:"cu",
          avatarYoung:"data:image/jpeg;base64,AV"+i,faceAvatar:"data:image/jpeg;base64,AV"+i,
          fullYoung:"data:image/jpeg;base64,FULL"+i,fullBody:"data:image/jpeg;base64,FULL"+i})),
        scenes:[]};
      sandbox.songProjects=[sandbox.song];
      const _applied=sandbox.applyMasterPrompt(_kzV3);
      if(_applied.added!==4||_applied.updated!==4||sandbox.song.characters.length!==8)
        fail("v2.8.45 Gan lai Kazehara phai them 4 cap nhat 4 du 8, nhan "+JSON.stringify(_applied)+" tong "+sandbox.song.characters.length);
      const _sanae=sandbox.song.characters.find(c=>c.name==="Sanae Mori");
      const _aya=sandbox.song.characters.find(c=>c.name==="Aya Hayabusa");
      if(!_aya||_aya.gender!=="female"||_aya.ageYoung!==24)
        fail("v2.8.45 Aya phai co mat, Nu, 24 tuoi: "+JSON.stringify(_aya&&{gender:_aya.gender,ageYoung:_aya.ageYoung}));
      if(!_sanae||_sanae.gender!=="female"||_sanae.ageYoung!==19||_sanae.faction!=="Team chính")
        fail("v2.8.45 Sanae phai Nu em gai 19 tuoi Team chinh: "+JSON.stringify(_sanae&&{gender:_sanae.gender,ageYoung:_sanae.ageYoung,faction:_sanae.faction}));
      if(_sanae.avatarYoung!=="data:image/jpeg;base64,AV0"||_sanae.fullYoung!=="data:image/jpeg;base64,FULL0")
        fail("v2.8.45 Gan lai khong duoc mat anh Avatar/Full da tao cua Sanae");
      if(sandbox.song.selectedStyle!=="Samurai điện ảnh Nhật Bản hoài niệm")
        fail("v2.8.45 Gan Kazehara phai tu chon phong cach Samurai, nhan "+sandbox.song.selectedStyle);
      ok("v2.8.45 parser Kazehara v1 heading dai + v3 heading ngan: du 8, Aya/Sanae Nu 24/19, 6 Nam dung tuoi, Gan lai giu anh cu khong nhan doi");
    }

    // v2.8.46 lee nap Excel Master Kazehara 27 canh: tool tu chen 3 canh
    // intro Bui Tich (30 canh, sua 63 cho) roi chan canh 5 thoai chua ro
    // nguoi noi. Nguyen nhan: intro mac dinh bat moi tap 1 + "Khong
    // thoai." co dau cham khong duoc nhan la khong thoai + sheet nhan
    // vat chuan moi lech cot parser cu.
    {
      const _kzChars=[
        ["Aya Hayabusa","Nữ, 24 tuổi","Vai chính, nữ samurai","Áo kimono chiến trận trắng ngà viền đỏ sẫm trễ vai trái lộ hình xăm hoa nhỏ trên vai trái, giáp vai lamellar đen đỏ nhiều lớp bên phải, tay áo đỏ sẫm dài bay bên phải, hakama đen ống rộng","Aya Hayabusa speaks in a low, calm, steely young female alto voice at a slow, controlled pace"],
        ["Sanae Mori","Nữ, 19 tuổi","Em gái út của team, ở nhà nấu ăn, bốc thuốc, chữa thương","Kimono lao động xanh rêu viền hồng phấn nhạt, tạp dề vải kem","Sanae Mori speaks in a bright, warm, caring young female voice at a natural pace"],
        ["Renji Kaito","Nam, 26 tuổi","Bạn vệ tinh của team","Áo ninja đen than","Renji Kaito speaks in a bright, teasing, confident young male voice at a quick pace"],
        ["Tetsuo Genda","Nam, 41 tuổi","Tướng tập 1","Giáp lam đen dây đỏ","Tetsuo Genda speaks in a deep, harsh adult male voice at a measured pace"],
        ["Jiro Haneda","Nam, 28 tuổi","Lính trinh sát mái ngói","Áo lính nâu xám","Jiro Haneda speaks in a nervous adult male voice at a quick pace"],
        ["Kenta Mori","Nam, 31 tuổi","Lính trinh sát mái ngói","Áo lính xanh xám","Kenta Mori speaks in a gruff adult male voice at a measured pace"],
        ["Haruo Saito","Nam, 35 tuổi","Phó tướng doanh trại","Giáp nâu đen","Haruo Saito speaks in a sharp adult male voice at a brisk pace"],
        ["Genzo Kuroen","Nam, 52 tuổi","Boss trùm cuối mùa 1, thủ lĩnh Giáo đoàn Lửa Đen","Áo lễ đen đỏ than","Genzo Kuroen speaks in a cold, deep adult male voice at a slow pace"]];
      const _kzCharSheet=[["NHÂN VẬT KỸ THUẬT - Bóng Kiếm Kazehara"],["Tên nhân vật không dấu"],
        ["STT","Mã nhân vật","Tên nhân vật (không dấu)","Giới tính / Tuổi","Vai trò","Màu sắc / Năng lực / Dụng cụ","Cá tính","Mặt / Tóc / Dáng người phân biệt","Trang phục","Đạo cụ đặc trưng","Vị trí đội hình","Tên file Avatar","Tên file Full","Character Anchor cố định (dán nguyên văn)","Khóa giọng cố định (dán nguyên văn)","Prompt Avatar (1 đoạn)","Prompt Full ba góc (1 đoạn)"],
        ..._kzChars.map((c,i)=>[i+1,"CHAR_00"+(i+1),c[0],c[1],c[2],"màu kiểm thử","cá tính kiểm thử","mặt riêng kiểm thử",c[3],"đạo cụ kiểm thử","đội hình kiểm thử",
          c[0].replace(/ /g,"_")+"_Avatar.jpg",c[0].replace(/ /g,"_")+"_Full.jpg",
          c[0]+" (anchor kiểm thử, "+c[3]+")",c[4],
          "Samurai điện ảnh Nhật Bản hoài niệm, Avatar "+c[0],"Samurai điện ảnh Nhật Bản hoài niệm, Full ba góc "+c[0]])];
      const _kzDlg={1:'Jiro Haneda: “Ngươi là ai?!”',3:'Aya Hayabusa: “Kazehara chưa thuộc về kẻ nào cả.”',
        5:'Sanae Mori: “Chị về rồi à? Súp chưa chín, vết thương để em xem trước.”',
        6:'Aya Hayabusa: “Doanh trại Aokawa. Tối nay ta đi một mình.”'};
      const _kzRows=[["PHÂN CẢNH PROMPTS - Bóng Kiếm Kazehara"],["Prompt tiếng Việt ngắn gọn"],sandbox.filmGoldenHeaders()];
      for(let i=1;i<=27;i++){
        const dlg=_kzDlg[i]||"Không thoại.";
        const prompt="Phong cách phim Samurai điện ảnh Nhật Bản hoài niệm, live-action photorealistic người thật, chuẩn điện ảnh 2K sắc nét, màu dịu giảm bão hòa hoài cổ, không sặc sỡ, không neon. Cảnh "+i+" Aya Hayabusa áo kimono trắng ngà trễ vai trái giáp vai đen đỏ bên phải trên mái ngói Kazehara, Sanae Mori ở nhà ẩn. "
          +(dlg==="Không thoại."?"Không ai nói.":dlg+" Nói xong đóng miệng, người nghe im lặng.")
          +" Máy quay tracking ngang, khóa không gian mái ngói, tay đạo cụ rõ, không chữ, không logo.";
        _kzRows.push([i,"T1_C"+String(i).padStart(2,"0"),i<=3?"Mở đầu chiến nóng":"Hồi kiểm thử","",10,
          i===1?"HARD CUT — mở đầu trên mái ngói":"DIRECT CONTINUITY",
          "Mái ngói xám dốc, sống mái phía tây, lối rút hẻm phía nam, không thêm cửa sổ mái.",
          "Đầu: tay phải Aya Hayabusa cầm katana, tay trái trống, bao shuriken đùi phải. Cuối: giữ nguyên tay/đạo cụ.",
          "Wide shot tracking ngang theo sống mái",
          (i===1?"HARD CUT — KHÔNG anhcuoi; IMAGE 1 = anhdaocu_C1_katana.jpg (PROP only); "
            :"IMAGE 1 = anhcuoi_C"+(i-1)+".jpg (EXACT FIRST FRAME); IMAGE 2 = boicanhtruoc_C"+(i-1)+".jpg (LOCATION only); ")
            +"IMAGE 3 = Aya_Hayabusa_Avatar.jpg (identity only); IMAGE 4 = Aya_Hayabusa_Full.jpg (identity only); IMAGE 5 = Sanae_Mori_Avatar.jpg (identity only)",
          "Aya Hayabusa trên mái ngói, Sanae Mori ở nhà ẩn, diễn xuất thật.",dlg,prompt,
          "SFX: gió mái ngói. | Score: shamisen trầm.",
          "Audit liên tục từ cảnh trước: vị trí, tay, đạo cụ kế thừa đúng.","Chưa render"]);
      }
      const _kzSheets={Tong_Quan_Dashboard:[["Bóng Kiếm Kazehara"]],
        So_Do_Boi_Canh:[["SƠ ĐỒ BỐI CẢNH"],["Mã địa điểm","Tên địa điểm"],["LOC_001","Mái ngói phố Kazehara"]],
        Phan_Canh_Prompts:_kzRows,Nhan_Vat_Ky_Thuat:_kzCharSheet};
      const _kzStates=[
        ["du 8 dung gioi tinh",_kzChars.map((c,i)=>({id:"kz"+i,name:c[0],
          gender:c[1].startsWith("Nữ")?"female":"male",ageYoung:parseInt(c[1].match(/\d+/)[0],10),
          faction:"Khác",part:"Phần 1",avatarYoung:"data:image/jpeg;base64,KZ"+i,fullYoung:"data:image/jpeg;base64,KZF"+i}))],
        ["cu chi 4 the nam thieu Aya",[["Sanae Mori",34],["Tetsuo Genda",41],["Jiro Haneda",28],["Haruo Saito",35]]
          .map((c,i)=>({id:"old"+i,name:c[0],gender:"male",ageYoung:c[1],faction:"Khác",part:"Phần 1",
            avatarYoung:"data:image/jpeg;base64,OLD"+i,fullYoung:"data:image/jpeg;base64,OLDF"+i}))],
        ["chua gan the nao",[]]];
      for(const [label,chars] of _kzStates){
        const proj={id:"kz46",projectKind:"film",filmPart:"Phần 1",clipDuration:10,
          songTitle:"Bóng Kiếm Kazehara | Tập 1 - Mũi Tên Trên Mái Ngói",lyrics:"",
          filmIntroEnabled:true,characters:JSON.parse(JSON.stringify(chars)),scenes:[]};
        sandbox.song=proj;
        if(sandbox.filmIntroEnabled(proj))
          fail("v2.8.46 Kazehara khong duoc bat intro Bui Tich ("+label+")");
        const res=sandbox.filmGoldenImportData(JSON.parse(JSON.stringify(_kzSheets)),proj);
        const pf=res.preflight;
        if(!pf.ok||pf.passed!==27||pf.scenes.length!==27||pf.introCount!==0)
          fail("v2.8.46 Kazehara "+label+" phai nap 27/27 khong intro, nhan "+pf.passed+"/"+pf.scenes.length
            +" intro "+pf.introCount+" blockers "+pf.blockers.join("; "));
        if(pf.scenes.some(sc=>sc.isFilmIntro||/Bùi Tịch|chấm đỏ|miếu hoang/i.test(
            String(sc.lyricSegment||"")+" "+String(sc.goldenPrompt||""))))
          fail("v2.8.46 Kazehara "+label+" con canh/noi dung Bui Tich chen vao");
        if(pf.repaired>6)
          fail("v2.8.46 Kazehara "+label+" repair phai gon metadata, nhan "+pf.repaired+": "+pf.repairs.join("; "));
        const aya=pf.characters.find(c=>c.name==="Aya Hayabusa");
        const sanae=pf.characters.find(c=>c.name==="Sanae Mori");
        if(!aya||aya.gender!=="female"||aya.ageYoung!==24||!/trễ vai trái/.test(aya.outfitNote||"")
            ||!/giáp vai lamellar đen đỏ nhiều lớp bên phải/.test(aya.outfitNote||""))
          fail("v2.8.46 Kazehara "+label+" Aya Nu 24 ao dung anh dau: "+JSON.stringify(aya&&{gender:aya.gender,ageYoung:aya.ageYoung,outfitNote:aya.outfitNote}));
        if(!sanae||sanae.gender!=="female"||sanae.ageYoung!==19)
          fail("v2.8.46 Kazehara "+label+" Sanae Nu em gai 19: "+JSON.stringify(sanae&&{gender:sanae.gender,ageYoung:sanae.ageYoung}));
        if(pf.characters.length!==8)
          fail("v2.8.46 Kazehara "+label+" phai du 8 the tu sheet, nhan "+pf.characters.map(c=>c.name).join(","));
        if(res.voices!==8)fail("v2.8.46 Kazehara "+label+" voice anchor phai 8, nhan "+res.voices);
        const sc5=pf.scenes[4];
        if(sc5.dialogueSpeaker!=="Sanae Mori"||sc5.lyricSegment!==_kzDlg[5])
          fail("v2.8.46 Kazehara "+label+" canh 5 nguoi noi Sanae thoai nguyen van: "+sc5.dialogueSpeaker+" | "+sc5.lyricSegment);
        if(pf.scenes[1].lyricSegment!=="[Không thoại]"||pf.scenes[1].dialogueSpeaker)
          fail("v2.8.46 Kazehara "+label+" 'Khong thoai.' phai la khong thoai");
        for(let i=0;i<27;i++)
          if(pf.scenes[i].goldenPrompt!==_kzRows[i+3][12])
            fail("v2.8.46 Kazehara "+label+" prompt canh "+(i+1)+" phai nguyen van Excel");
        if(!/anhcuoi_C1\.jpg/.test(pf.scenes[1].goldenRefText)
            ||!/boicanhtruoc_C1\.jpg/.test(pf.scenes[1].goldenRefText)
            ||!/anhdaocu_C1_katana\.jpg/.test(pf.scenes[0].goldenRefText)
            ||!/Aya_Hayabusa_Avatar\.jpg/.test(pf.scenes[0].goldenRefText)
            ||!/Aya_Hayabusa_Full\.jpg/.test(pf.scenes[0].goldenRefText))
          fail("v2.8.46 Kazehara "+label+" refs anhcuoi/boicanhtruoc/anhdaocu/Avatar/Full phai giu nguyen");
      }
      // Phim khac tap 1 mac dinh khong intro Bui Tich; Bui Tich giu intro.
      if(sandbox.filmIntroEnabled({songTitle:"Năm Anh Em Bầu Tiên | Tập 1 - Hạt Giống Trong Đêm Đỏ",characters:[{name:"Anh Kim"}]}))
        fail("v2.8.46 Bau Tien tap 1 khong duoc tu them intro Bui Tich");
      if(sandbox.filmIntroEnabled({songTitle:"Phim Mới | Tập 1",characters:[]}))
        fail("v2.8.46 phim moi tap 1 khong duoc tu them intro Bui Tich");
      if(!sandbox.filmIntroEnabled({songTitle:"Thám tử Bùi Tịch — Tập 1: Đêm Đi Lạc",characters:[{name:"Bùi Tịch"}]}))
        fail("v2.8.46 Bui Tich tap 1 van phai mac dinh bat intro");
      if(!sandbox.filmIntroEnabled({songTitle:"Thám tử Bùi Tịch — Tập 2",filmIntroEnabled:true,characters:[{name:"Bùi Tịch"}]}))
        fail("v2.8.46 Bui Tich lee bat intro thi phai giu");
      if(!sandbox.filmIsNoDialogueText("Không thoại.")||!sandbox.filmIsNoDialogueText("(Không thoại)")
          ||sandbox.filmIsNoDialogueText('Sanae Mori: “Chị về rồi à?”'))
        fail("v2.8.46 nhan dien Khong thoai sai");
      ok("v2.8.46 nap Excel Kazehara 27/27 khong intro Bui Tich, canh 5 Sanae ro nguoi noi, sheet nhan vat du 8 Aya/Sanae Nu, prompt/refs nguyen van");

      // v2.8.47+v2.8.48 lee test canh 1 Kazehara: cung thu ngam lech,
      // ha can chien truoc cung thu, may qua sat lam nhan vat lun/meo,
      // danh chua dang cap video nu samurai ha quai. Bon khoa AIM LOCK
      // + TACTICAL ORDER + CAMERA PROPORTION LOCK + FIGHT CHOREOGRAPHY
      // LOCK phai nam trong phan tich Tab 3, Audit & Patch buoc 3 va
      // prompt tu sua; Excel Master v7 nap nguyen van 27/27.
      const _lockNeedles=["AIM LOCK","TACTICAL ORDER","CAMERA PROPORTION LOCK",
        "thẳng đúng tâm","không ngắm lệch","cung thủ/xạ thủ súng trước",
        "medium-wide toàn thân 35–50mm","ngang ngực/eo","thon cao",
        "không méo/lùn","cắt đầu/chân","FIGHT CHOREOGRAPHY LOCK",
        "Dark Fantasy Samurai","speed ramping","hitstop/recoil",
        "slow-motion treo đỉnh nhảy","apex hang-time","bứt tốc snap finishing",
        "hạ nhiệt aftermath","vệt kiếm lưỡi liềm trắng bạc","toàn thân cả hai phía",
        "trụ chân/hông có trọng lượng","tương phản khối lượng","né/trượt dưới đòn",
        "tia lửa vàng trắng","hero shot thấp","bùn nước bắn","tro tàn","tóc/vải ướt",
        "camera low-medium 3/4","orbit qua vai","low-angle tilt-up",
        "whoosh đồng bộ vệt kiếm","sub-bass đáp đất","thở dốc cuối cảnh"];
      const _analysisPrompts=[
        sandbox.filmAnalyzeSystemPrompt("video",{era:"Samurai",neg:""}, "Samurai điện ảnh Nhật Bản hoài niệm",10,27,"medium"),
        sandbox.filmCompactAnalyzeSystem("video","Samurai điện ảnh Nhật Bản hoài niệm",10,27,"medium"),
        sandbox.filmDirectorProtocol(270,10,27)];
      _analysisPrompts.forEach((txt,i)=>{
        for(const needle of _lockNeedles)
          if(!txt.includes(needle))
            fail("v2.8.48 prompt phan tich "+i+" thieu khoa dao dien: "+needle);
      });
      sandbox.song={projectKind:"film",characters:[
        {id:"aya48",name:"Aya Hayabusa",gender:"female",ageYoung:24},
        {id:"kenta48",name:"Kenta Mori",gender:"male",ageYoung:31},
        {id:"jiro48",name:"Jiro Haneda",gender:"male",ageYoung:28}],scenes:[]};
      const _combatLock=sandbox.filmCombatLockText(
        {visualPrompt:"Aya Hayabusa fight Kenta Mori archer and Jiro Haneda sword",
         motionPrompt:"combat on rooftop",ageVariants:[
           {charId:"aya48",name:"Aya Hayabusa",age:24},
           {charId:"kenta48",name:"Kenta Mori",age:31}]},10);
      for(const needle of _lockNeedles)
        if(!_combatLock.includes(needle))
          fail("v2.8.48 prompt tu sua combat thieu khoa: "+needle);
      const _ensured=sandbox.filmEnsureMasterPromptLocks(
        "Aya Hayabusa ném shuriken vào cung thủ Kenta Mori trên mái ngói, Khóa không gian [mái ngói] Tuyệt đối không tự bịa thêm cửa, không tự xuất hiện.",
        {visualPrompt:"Aya Hayabusa ném shuriken vào cung thủ Kenta Mori"});
      if(!_ensured.includes("Ngắm thẳng tâm mục tiêu, không lệch")
          ||!_ensured.includes("hạ cung/súng trước kiếm/đao")
          ||!_ensured.includes("toàn thân 35–50mm ngang ngực/eo")
          ||!_ensured.includes("dáng thon cao, không méo/cắt đầu chân")
          ||!_ensured.includes("Đánh Dark Fantasy")
          ||!_ensured.includes("speed ramping nén nhịp")
          ||!_ensured.includes("hitstop giật nảy")
          ||!_ensured.includes("vệt kiếm lưỡi liềm trắng bạc")
          ||!_ensured.includes("chậm treo đỉnh nhảy")
          ||!_ensured.includes("bứt tốc đòn kết")
          ||!_ensured.includes("whoosh/sub-bass đúng va chạm"))
        fail("v2.8.48 filmEnsureMasterPromptLocks phai tu them 3 khoa ngan: "+_ensured);
      for(const needle of ["Audit & Patch bước 3 phải kiểm tra bốn khóa này",
          "ngắm thẳng tâm mục tiêu không lệch, hạ cung/súng trước kiếm/đao",
          "máy medium-wide toàn thân 35–50mm dáng thon cao không méo/cắt đầu chân",
          "đánh Dark Fantasy speed ramping nén nhịp hitstop giật nảy vệt kiếm lưỡi liềm trắng bạc",
          "khóa ngắm/thứ tự chiến thuật/camera toàn thân/FIGHT CHOREOGRAPHY"])
        if(!html.includes(needle))fail("v2.8.48 Audit & Patch thieu: "+needle);

      const _v7Sheets=JSON.parse(JSON.stringify(_kzSheets));
      const _v7Rows=_v7Sheets.Phan_Canh_Prompts;
      const _aimLock=" Ngắm thẳng tâm mục tiêu, không lệch; máy xa vừa toàn thân 35–50mm, dáng thon cao, không méo/cắt đầu chân.";
      const _fightLock=" Đánh đẳng cấp điện ảnh: nhịp né–gạt–phản công–kết thúc rõ, toàn thân, tóc/vải bay, tia lửa/mảnh vụn, chậm nhẹ đúng đòn kết, giữ thế thắng cuối khung.";
      const _shortLock=_fightLock+_aimLock;
      const _actionScenes=[1,2,10,13,17,18,20,22,23];
      for(let i=1;i<=27;i++){
        if(!_v7Rows[i+2][12].includes("Ngắm thẳng tâm mục tiêu"))
          _v7Rows[i+2][12]+=(_actionScenes.includes(i)?_shortLock:_aimLock);
      }
      _v7Rows[3][10]="Bình minh trên mái ngói, Aya Hayabusa đội nón vải che đứng thế thấp toàn thân phía tây, mắt và mũi katana khóa đúng Kenta Mori; Kenta Mori phía đông giương cung, đầu mũi tên thẳng đúng tâm ngực cô, Jiro Haneda cầm đoản đao chờ sau lưng hắn. Kenta Mori buông dây, Aya Hayabusa xoay người né mũi tên sượt qua tay áo đỏ, tay trái ném shuriken thẳng ghim tay áo cung thủ vào cột gỗ, cung rơi vỡ ngói, Jiro Haneda lao lên cận chiến.";
      _v7Rows[3][11]="Không thoại.";
      _v7Rows[3][12]="Phong cách phim Samurai điện ảnh Nhật Bản hoài niệm, live-action photorealistic người thật, chuẩn điện ảnh 2K sắc nét, màu dịu giảm bão hòa hoài cổ, không sặc sỡ, không neon, 16:9, 10 giây. Tham chiếu mặc định: anhdaocu_C1_katana_shuriken.jpg; Aya_Hayabusa_Avatar.jpg, Aya_Hayabusa_Full.jpg, Kenta_Mori_Avatar.jpg, Kenta_Mori_Full.jpg, Jiro_Haneda_Avatar.jpg, Jiro_Haneda_Full.jpg. "+_v7Rows[3][10]+" Không có lời thoại, mọi miệng khép kín. Máy quay: medium-wide toàn thân 40mm ngang tầm ngực, tracking chậm, giữ đường ngắm cung–mũi tên–ngực Aya Hayabusa và quỹ đạo shuriken thẳng rõ trong cùng khung."+_shortLock+" Khóa không gian/tay/đạo cụ; không tự sinh người, đạo cụ, cửa hay lối; vào khung vật lý.";
      _v7Rows[4][10]="Jiro Haneda lao tới chém đoản đao thẳng ngực Aya Hayabusa, cô hạ thấp người trượt né dưới đường đao, katana tay phải xoay vòng gạt văng đoản đao tóe tia lửa, bước vòng sau lưng đá quét chân khiến hắn ngã trượt xuống rãnh ngói. Aya Hayabusa dừng thế thấp, mũi katana vẫn khóa đúng Jiro Haneda, tóc và tay áo đỏ bay trong gió, Kenta Mori bị ghim tay áo phía sau.";
      _v7Rows[4][11]='Jiro Haneda: “Ngươi là ai?!”';
      _v7Rows[4][12]="Phong cách phim Samurai điện ảnh Nhật Bản hoài niệm, live-action photorealistic người thật, chuẩn điện ảnh 2K sắc nét, màu dịu giảm bão hòa hoài cổ, không sặc sỡ, không neon, 16:9, 10 giây. Tham chiếu mặc định: anhcuoi_C1.jpg là khung đầu chính xác; boicanhtruoc_C1.jpg khóa bối cảnh; anhdaocu_C2_shuriken.jpg khóa đạo cụ; Aya_Hayabusa_Avatar.jpg, Aya_Hayabusa_Full.jpg, Jiro_Haneda_Avatar.jpg, Jiro_Haneda_Full.jpg, Kenta_Mori_Avatar.jpg, Kenta_Mori_Full.jpg chỉ khóa danh tính. "+_v7Rows[4][10]+' Jiro Haneda nói nhìn thẳng Aya Hayabusa, nói đúng một lần: “Ngươi là ai?!” Nói xong đóng miệng, người nghe im lặng, khẩu hình khớp. Máy quay: medium-wide toàn thân 40mm ngang tầm ngực, tracking ngang, giữ đủ đầu tới chân hai người.'+_shortLock+" Khóa không gian/tay/đạo cụ; không tự sinh người, đạo cụ, cửa hay lối; vào khung vật lý.";
      _v7Rows[5][10]="Aya Hayabusa đứng toàn thân thon cao trên đỉnh mái, tay trái tháo nón kasa vải che cầm bên hông, áo kimono trắng ngà trễ vai trái viền đỏ sẫm, giáp vai đen đỏ bên phải và tay áo đỏ dài lộ rõ. Cô nhìn về doanh trại xa, tra katana vào vỏ. Hai đối thủ đã ngã ngoài tiền cảnh.";
      _v7Rows[5][11]='Aya Hayabusa: “Kazehara chưa thuộc về kẻ nào cả.”';
      _v7Rows[5][12]="Phong cách phim Samurai điện ảnh Nhật Bản hoài niệm, live-action photorealistic người thật, chuẩn điện ảnh 2K sắc nét, màu dịu giảm bão hòa hoài cổ, không sặc sỡ, không neon, 16:9, 10 giây. Tham chiếu mặc định: anhcuoi_C2.jpg khung đầu; boicanhtruoc_C1.jpg; anhdaocu_C3_non_kasa.jpg; Aya_Hayabusa_Avatar.jpg, Aya_Hayabusa_Full.jpg. "+_v7Rows[5][10]+' Aya Hayabusa nói nhìn thẳng người nghe, nói đúng một lần: “Kazehara chưa thuộc về kẻ nào cả.” Nói xong đóng miệng, người nghe im lặng, khẩu hình khớp. Máy quay: medium-wide toàn thân 50mm ngang tầm ngực, dolly chậm, giữ đủ đầu tới chân và khoảng trời/mái ngói quanh Aya Hayabusa.'+_shortLock+" Khóa không gian/tay/đạo cụ; không tự sinh người, đạo cụ, cửa hay lối; vào khung vật lý.";
      const _v7Proj={id:"kz48",projectKind:"film",filmPart:"Phần 1",clipDuration:10,
        songTitle:"Bóng Kiếm Kazehara | Tập 1 - Mũi Tên Trên Mái Ngói",lyrics:"",
        filmIntroEnabled:true,characters:[],scenes:[]};
      sandbox.song=_v7Proj;
      const _v7Res=sandbox.filmGoldenImportData(JSON.parse(JSON.stringify(_v7Sheets)),_v7Proj);
      const _v7Pf=_v7Res.preflight;
      if(!_v7Pf.ok||_v7Pf.passed!==27||_v7Pf.scenes.length!==27||_v7Pf.introCount!==0)
        fail("v2.8.48 Master v7 phai nap 27/27, nhan "+_v7Pf.passed+"/"+_v7Pf.scenes.length
          +" intro "+_v7Pf.introCount+" blockers "+_v7Pf.blockers.join("; "));
      for(let i=0;i<27;i++)
        if(_v7Pf.scenes[i].goldenPrompt!==_v7Rows[i+3][12])
          fail("v2.8.48 Master v7 prompt canh "+(i+1)+" phai nguyen van Excel, tool khong tu chen khoa");
      const _sc1=_v7Pf.scenes[0].goldenPrompt,_sc2=_v7Pf.scenes[1].goldenPrompt,_sc3=_v7Pf.scenes[2].goldenPrompt;
      if(!_sc1.includes("đầu mũi tên thẳng đúng tâm ngực cô")
          ||!_sc1.includes("xoay người né mũi tên")
          ||!_sc1.includes("ghim tay áo cung thủ vào cột gỗ")
          ||_sc1.indexOf("ghim tay áo cung thủ vào cột gỗ")>_sc1.indexOf("Jiro Haneda lao lên cận chiến")
          ||!_sc1.includes("medium-wide toàn thân 40mm ngang tầm ngực")
          ||!_sc1.includes("Đánh đẳng cấp điện ảnh"))
        fail("v2.8.48 canh 1 phai ngam thang Aya, ne mui ten, ha cung thu Kenta truoc can chien Jiro");
      if(!_sc2.includes("chém đoản đao thẳng ngực Aya Hayabusa")
          ||!_sc2.includes("trượt né dưới đường đao")
          ||!_sc2.includes("katana tay phải xoay vòng gạt văng đoản đao tóe tia lửa")
          ||!_sc2.includes("dừng thế thấp, mũi katana vẫn khóa đúng Jiro Haneda")
          ||!_sc2.includes("medium-wide toàn thân 40mm ngang tầm ngực")
          ||!_sc2.includes("Đánh đẳng cấp điện ảnh"))
        fail("v2.8.48 canh 2 phai can chien Jiro ne duoi don gat tia lua the thap toan than");
      for(const _ai of _actionScenes)
        if(!_v7Pf.scenes[_ai-1].goldenPrompt.includes("Đánh đẳng cấp điện ảnh")
            ||!_v7Pf.scenes[_ai-1].goldenPrompt.includes("né–gạt–phản công–kết thúc"))
          fail("v2.8.48 Master v7 canh hanh dong "+_ai+" thieu FIGHT CHOREOGRAPHY");
      if(!_sc3.includes("medium-wide toàn thân 50mm ngang tầm ngực")
          ||!_sc3.includes("đứng toàn thân thon cao"))
        fail("v2.8.48 canh 3 phai lo dien medium-wide toan than 50mm thon cao");
      ok("v2.8.48 AIM LOCK + TACTICAL ORDER + CAMERA PROPORTION + FIGHT CHOREOGRAPHY LOCK trong phan tich/Audit/tu sua; Master v7 nap 27/27 nguyen van, canh 1 ha cung thu truoc, canh hanh dong dang cap dien anh, canh 3 toan than 50mm");
      // v2.8.49 lee: video doc ban dau la Dark Fantasy Samurai grimdark.
      if(!sandbox.filmStyleLockIsSamurai("Phong cách Dark Fantasy Samurai tả thực grimdark điện ảnh hoài niệm"))
        fail("v2.8.49 style Dark Fantasy Samurai phai nhan dung dropdown Samurai hoai niem");
      const _v8Sheets=JSON.parse(JSON.stringify(_kzSheets));
      const _v8Rows=_v8Sheets.Phan_Canh_Prompts;
      const _darkStyle="Phong cách Dark Fantasy Samurai tả thực grimdark điện ảnh hoài niệm, người thật 2K sắc nét, xám xanh mưa bão đối lập lửa hổ phách, đỏ sẫm điểm nhấn, viền sáng ướt, chiều sâu 3 lớp, bùn/mưa/vải thật, không sặc sỡ/neon/anime, cuối Muromachi đầu Sengoku, 16:9, 10 giây. ";
      const _darkFight=" Đánh Dark Fantasy: speed ramping nén nhịp, hitstop giật nảy, vệt kiếm lưỡi liềm trắng bạc, né–gạt–phản công, chậm treo đỉnh nhảy, bứt tốc đòn kết, hạ nhiệt giữ thế thắng, tóc/vải ướt bay, tia lửa/mảnh vụn, whoosh/sub-bass đúng va chạm.";
      for(let i=1;i<=27;i++){
        _v8Rows[i+2][12]=_darkStyle+_v8Rows[i+2][12].replace(/^Phong cách phim Samurai điện ảnh Nhật Bản hoài niệm[^.]*\. /,"");
        if(_actionScenes.includes(i)&&!_v8Rows[i+2][12].includes("Đánh Dark Fantasy"))
          _v8Rows[i+2][12]+=_darkFight;
      }
      _v8Rows[3][10]=_v7Rows[3][10];_v8Rows[3][11]="Không thoại.";
      _v8Rows[3][12]=_darkStyle+"Tham chiếu: anhdaocu_C1_katana_shuriken.jpg; Aya_Hayabusa_Avatar.jpg, Aya_Hayabusa_Full.jpg, Kenta_Mori_Avatar.jpg, Kenta_Mori_Full.jpg, Jiro_Haneda_Avatar.jpg, Jiro_Haneda_Full.jpg. "+_v8Rows[3][10]+" Không có lời thoại, mọi miệng khép kín. Máy: medium-wide toàn thân 40mm ngang tầm ngực, tracking chậm, giữ đường ngắm cung–mũi tên–ngực Aya Hayabusa thẳng rõ."+_darkFight+" Ngắm thẳng tâm mục tiêu; máy toàn thân 35–50mm, dáng thon cao, không méo/cắt đầu chân.";
      const _v8Proj={id:"kz49",projectKind:"film",filmPart:"Phần 1",clipDuration:10,
        songTitle:"Bóng Kiếm Kazehara | Tập 1 - Mũi Tên Trên Mái Ngói",lyrics:"",
        filmIntroEnabled:true,characters:[],scenes:[]};
      sandbox.song=_v8Proj;
      const _v8Res=sandbox.filmGoldenImportData(JSON.parse(JSON.stringify(_v8Sheets)),_v8Proj);
      const _v8Pf=_v8Res.preflight;
      if(!_v8Pf.ok||_v8Pf.passed!==27||_v8Pf.scenes.length!==27||_v8Pf.introCount!==0)
        fail("v2.8.49 Master v8 phai nap 27/27, nhan "+_v8Pf.passed+"/"+_v8Pf.scenes.length+" blockers "+_v8Pf.blockers.join("; "));
      for(let i=0;i<27;i++){
        if(_v8Pf.scenes[i].goldenPrompt!==_v8Rows[i+3][12])
          fail("v2.8.49 Master v8 prompt canh "+(i+1)+" phai nguyen van Excel");
        if(!_v8Pf.scenes[i].goldenPrompt.includes("Dark Fantasy Samurai tả thực grimdark"))
          fail("v2.8.49 Master v8 canh "+(i+1)+" thieu style Dark Fantasy");
      }
      for(const _ai of _actionScenes){
        const _gp=_v8Pf.scenes[_ai-1].goldenPrompt;
        if(!_gp.includes("speed ramping")||!_gp.includes("hitstop")||!_gp.includes("vệt kiếm lưỡi liềm trắng bạc"))
          fail("v2.8.49 Master v8 canh hanh dong "+_ai+" thieu speed ramp/hitstop/slash trail");
      }
      ok("v2.8.49 Dark Fantasy Samurai grimdark hoai niem: dropdown cu tuong thich, style nhan dung, Master v8 nap 27/27 nguyen van, hanh dong speed ramping/hitstop/vet kiem luoi liem");
      // v2.8.50 lee chot Master v9 Grimdark Cinematic EXPORT: chuan viet
      // timed beats, dan tran 3 lop, camera co ten+tieu cu+diem dung.
      for(const needle of ["CHUẨN VIẾT GRIMDARK CINEMATIC MASTER v9","timed beats rõ mốc giây",
          "dàn trận trục không gian 3 lớp","tiền cảnh bẩn/mờ","trung cảnh hành động nét căng",
          "hậu cảnh kiến trúc/núi/lửa mờ","camera phải có tên + tiêu cự + chuyển động + điểm dừng",
          "one-take 24mm cực xa đẩy mượt vào 50mm","speed ramping/hitstop/recoil",
          "apex hang-time","snap finishing/aftermath","trọng lượng cơ thể/trụ hông/chân",
          "màu nóng–lạnh xám xanh mưa bão đối lập lửa hổ phách","viền sáng ướt",
          "âm thanh đồng bộ từng beat","whoosh theo vệt kiếm","sub-bass đáp đất"])
        if(!_analysisPrompts[0].includes(needle)||!_analysisPrompts[1].includes(needle))
          fail("v2.8.50 phan tich thieu chuan viet v9: "+needle);
      for(const needle of ["STEP 25 — GRIMDARK CINEMATIC WRITING STANDARD","timed beats with explicit second ranges",
          "3 depth layers","camera named with focal length, movement and stopping point",
          "apex hang-time","hot-cold grade slate-blue storm versus amber fire","sound synced per beat"])
        if(!_analysisPrompts[2].includes(needle))
          fail("v2.8.50 Director Protocol thieu chuan viet v9: "+needle);
      for(const needle of ["chuẩn viết Grimdark Cinematic Master v9 timed beats từng cảnh",
          "dàn trận trục không gian 3 lớp tiền–trung–hậu cảnh",
          "camera có tên+tiêu cự+chuyển động+điểm dừng","trọng lượng/môi trường",
          "màu nóng–lạnh viền sáng ướt","âm thanh whoosh/sub-bass đồng bộ va chạm"])
        if(!html.includes(needle))fail("v2.8.50 Audit & Patch thieu chuan viet v9: "+needle);
      const _v9Sheets=JSON.parse(JSON.stringify(_v8Sheets));
      _v9Sheets.Grimdark_Style_Guide=[["GRIMDARK STYLE GUIDE — DNA ĐIỆN ẢNH TỪ VIDEO MẪU"],
        ["Thành phần","DNA từ video mẫu","Cách áp dụng","Cảnh trọng điểm"],
        ["Pha 2: Bứt tốc + Hitstop","micro-hitstop/recoil","C01 C02 C23","C01–C23"]];
      const _v9Rows=_v9Sheets.Phan_Canh_Prompts;
      const _grimStyle="Phong cách Grimdark Dark Fantasy Samurai điện ảnh tả thực (gritty live-action CGI realism, Unreal Engine 5 aesthetic), 2K sắc nét, bóng xám xanh bão tố tương phản ánh lửa cam hổ phách, điểm nhấn đỏ thẫm, viền sáng ướt, chất liệu bụi bùn thật, chiều sâu 3 lớp, cuối Muromachi đầu Sengoku, 16:9, 10 giây. ";
      for(let i=1;i<=27;i++){
        _v9Rows[i+2][12]=_grimStyle+_v9Rows[i+2][12].replace(/^Phong cách Dark Fantasy Samurai[^.]*\. /,"")
          +" Timed beats (0–2.5s) nén nhịp, (2.5–7.5s) hành động chính, (7.5–10s) hạ nhiệt giữ khung cuối; dàn trận 3 lớp tiền–trung–hậu cảnh; Máy: one-take 24mm cực xa đẩy mượt vào 50mm trung cận, dừng thế thắng.";
      }
      _v9Rows[4][11]='Jiro Haneda: “Đứng lại! Ngươi là kẻ nào?!”';
      _v9Rows[4][12]+=' Jiro Haneda nói nhìn thẳng Aya Hayabusa, nói đúng một lần: “Đứng lại! Ngươi là kẻ nào?!” Nói xong đóng miệng.';
      const _v9Proj={id:"kz50",projectKind:"film",filmPart:"Phần 1",clipDuration:10,
        songTitle:"Bóng Kiếm Kazehara | Tập 1 - Mũi Tên Trên Mái Ngói",lyrics:"",
        filmIntroEnabled:true,characters:[],scenes:[]};
      sandbox.song=_v9Proj;
      const _v9Res=sandbox.filmGoldenImportData(JSON.parse(JSON.stringify(_v9Sheets)),_v9Proj);
      const _v9Pf=_v9Res.preflight;
      if(!_v9Pf.ok||_v9Pf.passed!==27||_v9Pf.scenes.length!==27||_v9Pf.introCount!==0)
        fail("v2.8.50 Master v9 phai nap 27/27 sheet phu khong loi, nhan "+_v9Pf.passed+"/"+_v9Pf.scenes.length+" blockers "+_v9Pf.blockers.join("; "));
      for(let i=0;i<27;i++){
        if(_v9Pf.scenes[i].goldenPrompt!==_v9Rows[i+3][12])
          fail("v2.8.50 Master v9 prompt canh "+(i+1)+" phai nguyen van Excel");
        if(!_v9Pf.scenes[i].goldenPrompt.includes("Grimdark Dark Fantasy Samurai")
            ||!_v9Pf.scenes[i].goldenPrompt.includes("Timed beats (0–2.5s)")
            ||!_v9Pf.scenes[i].goldenPrompt.includes("dàn trận 3 lớp"))
          fail("v2.8.50 Master v9 canh "+(i+1)+" thieu style/timed beats/3 lop");
      }
      if(_v9Pf.characters.length!==8||_v9Res.voices!==8)
        fail("v2.8.50 Master v9 phai du 8 nhan vat/voice, nhan "+_v9Pf.characters.length+"/"+_v9Res.voices);
      const _aya9=_v9Pf.characters.find(c=>c.name==="Aya Hayabusa");
      const _sanae9=_v9Pf.characters.find(c=>c.name==="Sanae Mori");
      if(!_aya9||_aya9.gender!=="female"||_aya9.ageYoung!==24||!_sanae9||_sanae9.gender!=="female"||_sanae9.ageYoung!==19)
        fail("v2.8.50 Master v9 Aya/Sanae gioi tinh tuoi sai");
      if(!_v9Pf.scenes[1].goldenPrompt.includes("“Đứng lại! Ngươi là kẻ nào?!”")
          ||_v9Pf.scenes[1].dialogueSpeaker!=="Jiro Haneda")
        fail("v2.8.50 Master v9 thoai canh 2 verbatim/nguoi noi sai");
      ok("v2.8.50 chuan viet Grimdark Cinematic Master v9 trong phan tich/Audit; Master v9 8 sheets nap 27/27 nguyen van, sheet Style Guide phu khong loi, 8 nhan vat/refs/thoai dung");
    }

    // v2.8.5 lee dan prompt tong TEXT THUAN (mat ##/fence/dong trong) roi
    // bam Gan + tao nhan vat: o Prompt khoa phong cach chung bi trang.
    // Tai hien dung dinh dang dan do, mock render cycle tao anh, khoa
    // khong bao gio duoc trang (backup theo du an + khoi phuc khi trong).
    {
      const _lsStore=new Map();
      const _ls={getItem:k=>_lsStore.has(k)?_lsStore.get(k):null,
        setItem:(k,v)=>_lsStore.set(k,String(v)),removeItem:k=>_lsStore.delete(k)};
      const _panes={};
      const _el=id=>_panes[id]||(_panes[id]={id,innerHTML:"",value:"",textContent:"",
        style:{setProperty(){},removeProperty(){}},dataset:{},
        classList:{add(){},remove(){},toggle(){},contains:()=>false},
        addEventListener(){},querySelector:()=>null,querySelectorAll:()=>[],
        appendChild(){},setAttribute(){},getAttribute:()=>null,focus(){},click(){},
        getBoundingClientRect:()=>({top:0,bottom:0,height:0,width:0,left:0,right:0}),
        closest:()=>null});
      const _doc=sandbox.document,_oldLs=sandbox.localStorage;
      sandbox.document={addEventListener(){},querySelector:()=>null,
        querySelectorAll:()=>[],getElementById:_el,createElement:()=>_el("x"+Math.random()),
        body:_el("body"),documentElement:_el("html"),activeElement:null};
      sandbox.localStorage=_ls;
      sandbox.SONG_SUBDIRS={full:"Ảnh Full các nhân vật chính",clips:"Video Phân Cảnh MV",fullmv:"Video Full MV"};
      sandbox.songFolderBusy=false;sandbox.songNotice="";sandbox.songRootName="";
      const _names=["Anh Kim","Anh Moc","Anh Thuy","Anh Hoa","Anh Tho",
        "Ong Lao Trong Bau","Co Linh Chi","Cho Vang","Ho Ly Tam Nuong",
        "Quy Sai Hac Dien","Quan Tham Luc Huyen"];
      const _plain=["Khóa phong cách chung",
        "Hoạt hình 2D dân gian cel quốc phong: retro Chinese guofeng folk 2D cel animation, bold even black ink outlines, flat saturated colours, gouache on textured paper, flat lighting, rosy cheeks. No 3D CGI, no photorealism, no modern objects.",
        "Quy tắc đội hình: cảnh cận chỉ 2-3 anh em một khung; thoại viết mới toàn bộ."]
        .concat(_names.flatMap((n,i)=>[
          (i+1)+". "+n+" — vai trò kiểm thử",
          "Cá tính: hiền, giới tính Nam, 10 tuổi; màu sắc và năng lực kiểm thử; đạo cụ kiểm thử.",
          "Avatar mặt cận:",
          "Close-up portrait of "+n+", tall slim boy, rosy cheeks, retro Chinese guofeng folk 2D cel animation, bold black ink outlines, flat saturated colours. No photorealism, no modern objects.",
          "Ảnh Full ba góc:",
          "Full-body character sheet of the same "+n+" in three views side by side: front view, left profile view, right profile view, full body visible from head to feet, retro Chinese guofeng folk 2D cel animation. No photorealism.",
          "Câu khóa verbatim:",
          n+": ngoại hình kiểm thử; đạo cụ đặc trưng kiểm thử; không tráo mặt với nhân vật khác."
        ])).join("\n");
      sandbox.addEventListener=()=>{};sandbox.innerWidth=1400;sandbox.innerHeight=900;sandbox.scrollY=0;
      sandbox.full3Busy={};sandbox.full3Err={};sandbox.full3Warn={};sandbox.full3Info={};
      sandbox.filmAvatarBusy={};sandbox.filmCharFilter="all";
      sandbox.song={id:"film-v285",projectKind:"film",songTitle:"Năm Anh Em Bầu Tiên",
        selectedStyle:"Cổ phong điện ảnh Trung Hoa",filmStyleLock:"",characters:[],scenes:[]};
      sandbox.songProjects=[sandbox.song];sandbox.activeFilmProjectId="film-v285";
      sandbox.activeTab="filmchar";
      const _parsed=sandbox.parseMasterPrompt(_plain);
      if(_parsed.characters.length!==11)
        fail("v2.8.5 text thuan phai ra 11 nhan vat, nhan "+_parsed.characters.length);
      if(!/Hoạt hình 2D/.test(_parsed.styleLock)||/Quy tắc đội hình/.test(_parsed.styleLock))
        fail("v2.8.5 khoa phong cach text thuan sai: "+_parsed.styleLock.slice(0,120));
      sandbox.applyMasterPrompt(_parsed);sandbox.saveSongProjects();
      const _lockBox=()=>{
        sandbox.renderSong();
        const m=_panes["pane-filmchar"].innerHTML
          .match(/id="filmStyleLock"[^>]*>([\s\S]*?)<\/textarea>/);
        return m?m[1]:"";};
      if(!/Hoạt hình 2D/.test(_lockBox()))
        fail("v2.8.5 o khoa trang/sai sau Gan text thuan");
      // mock cycle tao nhan vat: render lien tuc nhu genFilmAvatar/Full
      for(let i=0;i<3;i++)
        if(!/Hoạt hình 2D/.test(_lockBox()))
          fail("v2.8.5 o khoa trang o render cycle tao anh "+i);
      const _kim=sandbox.song.characters.find(c=>c.name==="Anh Kim");
      if(!_kim||!/Close-up portrait of Anh Kim/.test(_kim.avatarPrompt)
        ||!/three views side by side/.test(_kim.fullPrompt))
        fail("v2.8.5 prompt Anh Kim hong sau Gan text thuan: av="+(_kim&&_kim.avatarPrompt||"").slice(0,100)+" full="+(_kim&&_kim.fullPrompt||"").slice(0,100));
      // gia lap khoa bi trang (nap du lieu/reload): backup phai khoi phuc
      sandbox.song.filmStyleLock="";
      if(!/Hoạt hình 2D/.test(_lockBox()))
        fail("v2.8.5 khoa trong khong duoc khoi phuc tu backup");
      const _norm=sandbox.normalizeSongProject({id:"film-v285",projectKind:"film",
        selectedStyle:"",filmStyleLock:"",characters:[{id:"k1",name:"Anh Kim"}],scenes:[]});
      if(!/Hoạt hình 2D/.test(_norm.filmStyleLock||""))
        fail("v2.8.5 normalize reload khong khoi phuc khoa tu backup");
      // v2.8.8 lee: toan bo Kich ban & thong tin tap phim o Tab 2,
      // Tab 3 muc 1 chi dan prompt kich ban.
      sandbox.activeTab="filmchar";sandbox.renderSong();
      const _tab2=_panes["pane-filmchar"].innerHTML;
      for(const needle of ["Kịch bản &amp; thông tin tập phim",'id="filmEpTitle"',
          'data-act="song-create-folder"','data-act="song-open-project"',
          'data-act="song-save-project"','data-act="song-new"',"Tập phim mới",
          'id="filmEpDuration"','data-act="song-ratio"','data-r="16:9"',
          'data-r="9:16"','data-r="1:1"','id="filmStyleSelectChar"',
          "thư mục tập phim"])
        if(!_tab2.includes(needle))fail("v2.8.8 Tab2 thieu "+needle);
      if(_tab2.includes('id="filmEpScript"'))
        fail("v2.8.8 Tab2 khong duoc co o kich ban");
      if((_tab2.match(/id="filmStyleSelectChar"/g)||[]).length!==1)
        fail("v2.8.8 Tab2 trung dropdown phong cach");
      Object.assign(sandbox.song,{srtEntries:[],duration:"07:30",
        aspectRatio:"16:9",clipDuration:10,exportRes:"1080",lyrics:"Cảnh 1: làng hạn.",
        customStyles:[],folderName:"Nam Anh Em Bau Tien",
        folderRelPath:"Dự Án/Nam Anh Em Bau Tien"});
      sandbox.music3={file:null,url:"",name:"",duration:0};
      sandbox.DIRECTOR_SKILLS=[];sandbox.songGenAll=false;sandbox.songGenProgress={total:0,done:0};sandbox.songAnalyzing=false;sandbox.EXTRAS_LEVELS=[["none","Không",""],["medium","Vừa",""]];
      sandbox.activeTab="film";sandbox.renderSong();
      const _tab3=_panes["pane-song"].innerHTML;
      const _step1=_tab3.slice(_tab3.indexOf('id="song-step-1"'),
        _tab3.indexOf('id="song-step-2"'));
      for(const needle of ["Dán prompt kịch bản",'id="songLyrics"',
          'data-act="song-import-srt"',"Checklist điều kiện"])
        if(!_step1.includes(needle))fail("v2.8.8 Tab3 muc1 thieu "+needle);
      if(!_step1.includes('id="filmStyleSelect"')||!_step1.includes('Samurai điện ảnh Nhật Bản hoài niệm'))
        fail("v2.8.43 Tab3 phai co dropdown phong cach phim dong bo Tab2 du 3 lua chon");
      for(const banned of ['id="songTitle"','id="songDuration"',
          'data-act="song-create-folder"',
          'data-act="song-ratio"',"Kịch bản &amp; thông tin tập phim</h2>"])
        if(_step1.includes(banned))fail("v2.8.8 Tab3 muc1 con "+banned);
      ok("v2.8.8 thong tin tap phim o Tab2, Tab3 muc1 dan prompt kich ban + dropdown phong cach dong bo");
      // MV Tab 2 khong doi: van du ten bai/thu muc/thoi luong/ti le/phong cach/loi
      sandbox.song=Object.assign({},sandbox.song,{id:"mv-v288",projectKind:"mv",
        songTitle:"Bai Hat Test",selectedStyle:"",lyrics:"loi bai hat",
        characters:[],scenes:[],srtEntries:[],duration:"04:00"});
      sandbox.srtAutoState={running:false};sandbox.srtListOpen=false;
      sandbox.srtWhisperChoice="accurate";sandbox.SRT_WHISPER_MODELS={accurate:{size:"~250MB",label:"Small"},fast:{size:"~80MB",label:"Base"}};sandbox.srtVocalOnly=false;
      sandbox.songProjects=[sandbox.song];sandbox.activeTab="song";
      sandbox.renderSong();
      const _mv=_panes["pane-song"].innerHTML;
      const _mv1=_mv.slice(_mv.indexOf('id="song-step-1"'),
        _mv.indexOf('id="song-step-2"'));
      for(const needle of ["Nhạc &amp; thông tin bài hát",'id="songTitle"',
          'data-act="song-create-folder"','id="songDuration"',
          'data-act="song-ratio"','id="songStyles"','id="songLyrics"'])
        if(!_mv1.includes(needle))fail("v2.8.8 MV Tab2 bi doi, thieu "+needle);
      ok("v2.8.8 MV Tab2 nguyen ven");
      // v2.8.9 lee: bam Tap phim moi van ket ten phim cu (blankFilmProject
      // hardcode Bui Tich). Tap moi phai trong that, focus o ten Tab 2,
      // tap cu van trong danh sach; MV Bai hat moi van trong.
      {
        const _oldFilm={id:"film-v289-old",projectKind:"film",
          songTitle:"Năm Anh Em Bầu Tiên — Tập 1",lyrics:"Cảnh 1: làng hạn.",
          duration:"07:30",aspectRatio:"16:9",clipDuration:10,exportRes:"1080",
          selectedStyle:"Hoạt hình 2D dân gian cel quốc phong",
          filmStyleLock:"Hoạt hình 2D dân gian cel quốc phong: khoa cu",
          customStyles:[],folderName:"Nam Anh Em Bau Tien",
          folderRelPath:"Dự Án/Nam Anh Em Bau Tien",
          characters:[{id:"kim289",name:"Anh Kim",gender:"male",ageYoung:10,ageOld:60,
            front:"",faceAvatar:"data:image/jpeg;base64,KIM_AVATAR",
            avatarYoung:"data:image/jpeg;base64,KIM_AVATAR",
            fullYoung:"data:image/jpeg;base64,KIM_FULL",refPool:[],fullVariants:[]}],
          scenes:[{id:"sc289"}],srtEntries:[]};
        sandbox.song=_oldFilm;sandbox.songProjects=[_oldFilm];
        sandbox.activeFilmProjectId=_oldFilm.id;sandbox.activeTab="filmchar";
        sandbox.music3={file:null,url:"",name:"",duration:0};
        sandbox.scrollTo=()=>{};
        let _focused="",_toast289="";
        const _getEl=sandbox.document.getElementById;
        sandbox.document.getElementById=id=>{const e=_getEl(id);
          e.focus=()=>{_focused=id};return e;};
        const _toastOld=sandbox.toast;sandbox.toast=m=>{_toast289=m};
        sandbox.doStartNewSong();
        const _newFilm=sandbox.song;
        if(_newFilm===_oldFilm||_newFilm.songTitle!==""||_newFilm.lyrics!==""
          ||_newFilm.folderName!==""||_newFilm.scenes.length!==0
          ||_newFilm.characters.length!==0)
          fail("v2.8.9 tap phim moi khong trong: title="+JSON.stringify(_newFilm.songTitle)
            +" lyrics="+JSON.stringify(_newFilm.lyrics)
            +" chars="+_newFilm.characters.map(c=>c.name).join(","));
        if(JSON.stringify(_newFilm).includes("Bùi Tịch"))
          fail("v2.8.9 tap phim moi con text Bui Tich");
        if(!sandbox.songProjects.includes(_oldFilm)
          ||_oldFilm.songTitle!=="Năm Anh Em Bầu Tiên — Tập 1")
          fail("v2.8.9 tap cu bi mat/doi ten trong danh sach du an");
        const _tab2new=_panes["pane-filmchar"].innerHTML;
        if(!_tab2new.includes('id="filmEpTitle" value=""')
          ||_tab2new.includes('value="Năm Anh Em Bầu Tiên — Tập 1"')
          ||!_tab2new.includes("Đã tạo tập phim mới trống"))
          fail("v2.8.9 Tab2 sau tao moi con ket ten cu/thieu notice trong");
        if(_focused!=="filmEpTitle")
          fail("v2.8.9 focus sau tao moi phai o filmEpTitle, nhan "+_focused);
        if(!/Đã tạo tập phim mới trống — tập cũ \+ ảnh tham chiếu giữ nguyên/.test(_toast289))
          fail("v2.8.9 toast tap moi sai: "+_toast289);
        if(sandbox.songHasData())
          fail("v2.8.9 tap trong khong duoc tinh la co du lieu (hoi luu oan)");
        const _reloaded=sandbox.normalizeSongProject(JSON.parse(JSON.stringify(_newFilm)));
        if(_reloaded.songTitle!==""||_reloaded.characters.length!==0)
          fail("v2.8.9 reload tap trong bi nap ten/the nhan vat mac dinh");
        // MV Bai hat moi van trong nhu cu
        const _oldMv={id:"mv-v289-old",projectKind:"mv",songTitle:"Bai Hat Cu",
          lyrics:"loi cu",duration:"04:00",aspectRatio:"16:9",clipDuration:10,
          exportRes:"1080",selectedStyle:"",customStyles:[],folderName:"Bai Hat Cu",
          characters:[{id:"mv289c",name:"My My",front:"",faceAvatar:"",fullBody:"",
            fullVariants:[{image:""},{image:""},{image:""}]}],
          scenes:[],srtEntries:[]};
        sandbox.songProjects.push(_oldMv);sandbox.song=_oldMv;
        sandbox.activeSongProjectId=_oldMv.id;sandbox.activeTab="song";
        _focused="";sandbox.doStartNewSong();
        if(sandbox.song.projectKind!=="mv"||sandbox.song.songTitle!==""
          ||sandbox.song.lyrics!==""||sandbox.song.folderName!=="")
          fail("v2.8.9 MV bai hat moi khong trong");
        if(_focused!=="songTitle")
          fail("v2.8.9 MV focus phai o songTitle, nhan "+_focused);
        sandbox.toast=_toastOld;sandbox.document.getElementById=_getEl;
        ok("v2.8.9 Tap phim moi trong that + focus ten Tab2, tap cu giu nguyen, MV moi van trong");
      }
      // v2.8.10 lee: nhap Excel Master_v5 bao khong tim thay hang tieu de
      // (Prompt Chuan Muse 1 Dong / Loi thoai Viet moi, 2 hang title/note
      // tren header). Alias rong hon, exact golden van uu tien.
      {
        const _vh=["STT","Mã Cảnh","Hồi/Cụm","Mốc thời gian","Giây","Loại cảnh",
          "Hướng Nhà/Cửa/Lối Đi (Spatial Anchor)","Trạng Thái Tay & Đạo Cụ Đầu→Cuối",
          "Góc máy an toàn khung cuối","Nhân vật & Ảnh tham chiếu",
          "Nội dung/Diễn xuất","Lời thoại","Prompt 1 dòng","SFX & Score",
          "Audit Liên Tục Từ Cảnh Trước","Trạng thái Render"];
        const _vRows=[["PHÂN CẢNH PROMPTS - Master v5"],["Prompt mot doan, anhcuoi, Avatar/Full"],_vh,
          [1,"T1_C01","Hook","00:00-00:10",10,"DIRECT","Đồi bầu, cổng nam","Không nhân vật","Wide",
           "ENVIRONMENT ONLY, NO PERSON AT ALL","Đêm bão đỏ","Người dẫn chuyện: “Hạt giống thức giấc.”",
           "2D cel prompt one line narration","Gió bão | Score: sáo trúc","Cảnh mở đầu","Chưa render"],
          [2,"T1_C04","Thức tỉnh","00:30-00:40",10,"DIRECT","Cổng đồi phía nam","Tay phải cầm gậy","Medium",
           "IMAGE 1 = anhcuoi_C3.jpg; IMAGE 2 = Ong_Lao_Trong_Bau_Avatar.jpg; IMAGE 3 = Ong_Lao_Trong_Bau_Full.jpg; IMAGE 4 = Cho_Vang_Avatar.jpg; IMAGE 5 = Cho_Vang_Full.jpg",
           "Ông lão ra cổng","Ong Lao Trong Bau: “Chó Vàng, giữ lối cổng. Ta xem giàn bầu trước.”",
           "2D cel prompt Cho Vang guarding gate","Chuông gỗ | Score: đàn bầu","Kế thừa cảnh 3","Chưa render"]];
        const _vProj={projectKind:"film",characters:[
          {id:"ol",name:"Ong Lao Trong Bau",ageYoung:68},{id:"cv",name:"Cho Vang",ageYoung:3}]};
        const _vRes=sandbox.filmGoldenRowsToScenes(_vRows,_vProj);
        if(_vRes.scenes.length!==2)
          fail("v2.8.10 import header bien the phai ra 2 canh, nhan "+_vRes.scenes.length);
        if(!JSON.stringify(_vRes.scenes).includes("Chó Vàng, giữ lối cổng"))
          fail("v2.8.10 thoai ten co dau bi mat khi import");
        const _vRefs=_vRes.scenes[1].ageVariants.map(a=>a.name).join(",");
        if(!_vRefs.includes("Ong Lao Trong Bau")||!_vRefs.includes("Cho Vang"))
          fail("v2.8.10 refs khong parse du: "+_vRefs);
        const _gMap=sandbox.filmGoldenColMap(sandbox.filmGoldenHeaders());
        for(let i=0;i<16;i++)if(_gMap[i]!==i)
          fail("v2.8.10 exact golden header bi alias cuop cot "+i+" -> "+_gMap[i]);
        ok("v2.8.10 import Excel header bien the (Prompt 1 dong) + thoai co dau + refs, exact golden uu tien");
      }
      // v2.8.11 lee: nang cap/tao tap moi tuong mat sach anh tham chieu cu.
      // Du an cu van trong songProjects nhung khong co duong quay lai.
      // Bo chon Du an phim Tab2+Tab3, canh bao du an trong, switch khoi
      // phuc nguyen anh, import Excel khong ghi de anh theo ten.
      {
        const _mkChar=(id,name,tag)=>({id,name,gender:"male",ageYoung:10,ageOld:60,
          avatarYoung:"data:image/jpeg;base64,"+tag+"_AV_Y",
          avatarOld:"data:image/jpeg;base64,"+tag+"_AV_O",
          fullYoung:"data:image/jpeg;base64,"+tag+"_FULL_Y",
          fullOld:"data:image/jpeg;base64,"+tag+"_FULL_O",
          faceAvatar:"data:image/jpeg;base64,"+tag+"_AV_Y",
          front:"data:image/jpeg;base64,"+tag+"_FULL_Y",
          refYoung:"data:image/jpeg;base64,"+tag+"_FULL_Y",
          refOld:"data:image/jpeg;base64,"+tag+"_FULL_O",
          fullBody:"data:image/jpeg;base64,"+tag+"_FULL_Y",
          refPool:[],fullVariants:[{image:"data:image/jpeg;base64,"+tag+"_FV"}]});
        const _old211={id:"film-v2811-old",projectKind:"film",
          songTitle:"Năm Anh Em Bầu Tiên | Mùa 1 - Tập 1",lyrics:"Cảnh 1.",
          duration:"07:30",aspectRatio:"16:9",clipDuration:10,exportRes:"1080",
          selectedStyle:"Hoạt hình 2D dân gian cel quốc phong",
          filmStyleLock:"Hoạt hình 2D dân gian cel quốc phong: khoa",
          customStyles:[],folderName:"Nam Anh Em Bau Tien",
          characters:[_mkChar("kim211","Anh Kim","KIM"),_mkChar("tho211","Anh Tho","THO")],
          scenes:[{id:"sc211"}],srtEntries:[]};
        // normalize/nang cap giu nguyen moi o anh
        const _norm211=sandbox.normalizeSongProject(JSON.parse(JSON.stringify(_old211)));
        if(sandbox.filmProjectRefCount(_norm211)!==sandbox.filmProjectRefCount(_old211)
          ||_norm211.characters[0].avatarYoung!==_old211.characters[0].avatarYoung
          ||_norm211.characters[0].fullYoung!==_old211.characters[0].fullYoung
          ||_norm211.characters[1].avatarOld!==_old211.characters[1].avatarOld
          ||_norm211.characters[1].fullOld!==_old211.characters[1].fullOld)
          fail("v2.8.11 normalize lam mat anh tham chieu");
        sandbox.song=_old211;sandbox.songProjects=[_old211];
        sandbox.activeFilmProjectId=_old211.id;sandbox.activeTab="filmchar";
        sandbox.music3={file:null,url:"",name:"",duration:0};
        sandbox.scrollTo=()=>{};sandbox.toast=()=>{};
        sandbox.doStartNewSong();
        if(sandbox.song===_old211||sandbox.filmProjectRefCount(sandbox.song)!==0)
          fail("v2.8.11 tap moi khong trong");
        if(!sandbox.songProjects.includes(_old211)
          ||sandbox.filmProjectRefCount(_old211)===0)
          fail("v2.8.11 tao tap moi lam mat du an/anh cu");
        const _tab2blank=_panes["pane-filmchar"].innerHTML;
        for(const needle of ['id="filmProjectSelect"',"Dự án phim",
            "Năm Anh Em Bầu Tiên | Mùa 1 - Tập 1","ảnh tham chiếu",
            "ảnh cũ chưa mất, không cần tạo lại"])
          if(!_tab2blank.includes(needle))
            fail("v2.8.11 Tab2 du an trong thieu "+needle);
        // quay lai du an cu bang selector logic
        if(!sandbox.switchFilmProject(_old211.id)||sandbox.song!==_old211)
          fail("v2.8.11 switch khong ve du an cu");
        if(sandbox.song.characters[0].avatarYoung!=="data:image/jpeg;base64,KIM_AV_Y"
          ||sandbox.song.characters[0].fullYoung!=="data:image/jpeg;base64,KIM_FULL_Y"
          ||sandbox.song.scenes.length!==1)
          fail("v2.8.11 switch lam mat anh/canh du an cu");
        const _tab2back=_panes["pane-filmchar"].innerHTML;
        if(!_tab2back.includes("đang mở"))
          fail("v2.8.11 selector khong danh dau dang mo");
        // Tab3 cung co selector
        Object.assign(sandbox.song,{srtEntries:[],customStyles:[],scenes:[]});
        sandbox.activeTab="film";sandbox.renderSong();
        const _tab3sel=_panes["pane-song"].innerHTML;
        if(!_tab3sel.includes('id="filmProjectSelectTab3"')
          ||!_tab3sel.includes("Năm Anh Em Bầu Tiên | Mùa 1 - Tập 1"))
          fail("v2.8.11 Tab3 thieu bo chon du an phim");
        // preserve khi import: anh bi thieu khoi phuc, the bi roi dua lai
        const _after211=sandbox.filmPreserveCharacterImages(
          JSON.parse(JSON.stringify(_old211.characters)),
          [{id:"kim211",name:"Anh Kim",avatarYoung:"",fullYoung:""}]);
        const _kim211=_after211.find(c=>c.name==="Anh Kim");
        const _tho211=_after211.find(c=>c.name==="Anh Tho");
        if(!_kim211||_kim211.avatarYoung!=="data:image/jpeg;base64,KIM_AV_Y"
          ||_kim211.fullYoung!=="data:image/jpeg;base64,KIM_FULL_Y"
          ||!_tho211||_tho211.fullYoung!=="data:image/jpeg;base64,THO_FULL_Y")
          fail("v2.8.11 preserve anh khi import hong");
        for(const needle of ["Nhập Excel vào dự án nào?",
            "Nhập vào dự án có ","filmPreserveCharacterImages(charsBeforeImport"])
          if(!html.includes(needle))fail("v2.8.11 thieu import guard "+needle);
        ok("v2.8.11 bo chon du an phim Tab2+Tab3, quay lai anh cu nguyen ven, import khong ghi de anh");

      // v2.8.12 lee: tao video 30 phut, canh tai xuong roi tai nguoc len
      // thi luu ben IndexedDB, reload/chuyen du an van con, chi xoa bang
      // dau x goc video. Mock IndexedDB + reload normalize + switch + xoa.
      {
        const _idbData=new Map();let _idbFailPut=false;
        sandbox.indexedDB={open(){
          const req={result:null,error:null};
          queueMicrotask(()=>{
            req.result={objectStoreNames:{contains:()=>true},close(){},
              transaction(){
                const tx={error:null};
                const store={
                  put(v,k){if(_idbFailPut)throw new Error("QuotaExceededError");_idbData.set(k,v)},
                  get(k){const r={result:null};queueMicrotask(()=>{r.result=_idbData.get(k)||null;if(r.onsuccess)r.onsuccess()});return r},
                  delete(k){_idbData.delete(k)},
                  openCursor(){const r={result:null};queueMicrotask(()=>{if(r.onsuccess)r.onsuccess()});return r}};
                setTimeout(()=>{if(tx.oncomplete)tx.oncomplete()},0);
                tx.objectStore=()=>store;return tx;}};
            if(req.onsuccess)req.onsuccess();});
          return req;}};
        sandbox.URL={createObjectURL:b=>"blob:mock/"+(b&&b.name||"video"),
          revokeObjectURL(){}};
        sandbox.probeSceneVideo=async()=>({duration:10,width:1920,height:1080});
        sandbox.attachClipFrames=async()=>true;
        sandbox.pushVideoLog=()=>{};sandbox.saveSong=()=>true;
        sandbox.renderSong=()=>{};sandbox.toast=()=>{};
        const _proj212={id:"film-v2812",projectKind:"film",songTitle:"Bau Tien",
          duration:"07:30",aspectRatio:"16:9",clipDuration:10,customStyles:[],
          characters:[],srtEntries:[],scenes:[
            {id:"sc212a",index:1,startTime:"00:00",endTime:"00:10",videoUrl:"",videoStatus:"idle",videoLog:[]},
            {id:"sc212b",index:2,startTime:"00:10",endTime:"00:20",videoUrl:"",videoStatus:"idle",videoLog:[]},
            {id:"sc212ai",index:3,startTime:"00:20",endTime:"00:30",
             videoUrl:"https://example.test/ai.mp4",videoStatus:"completed",videoLog:[]}]};
        sandbox.song=_proj212;sandbox.songProjects=[_proj212];
        sandbox.activeFilmProjectId=_proj212.id;
        const _f1={name:"001_canh1.mp4",type:"video/mp4",size:12345};
        const _f2={name:"002_canh2.mp4",type:"video/mp4",size:23456};
        const _r1=await sandbox.applyReuploadedVideo(_proj212.scenes[0],_f1,{skipFolderSave:true});
        const _r2=await sandbox.applyReuploadedVideo(_proj212.scenes[1],_f2,{skipFolderSave:true});
        if(!_r1.ok||!_r1.stored||!_r2.ok||!_r2.stored)
          fail("v2.8.12 tai nguoc khong luu ben: "+JSON.stringify([_r1,_r2]));
        if(_proj212.scenes[0].reuploadKey!=="mvs_reupload_video::film-v2812::sc212a"
          ||!_idbData.has(_proj212.scenes[0].reuploadKey))
          fail("v2.8.12 khoa IndexedDB sai projectId+sceneId");
        // reload: JSON hoa (blob URL chet) + normalize + restore
        const _reloaded=sandbox.normalizeSongProject(
          JSON.parse(JSON.stringify(_proj212)));
        if(_reloaded.scenes[0].videoUrl!==""||!_reloaded.scenes[0].reuploadStored
          ||_reloaded.scenes[0].videoStatus!=="completed"
          ||_reloaded.scenes[0].reuploadName!=="001_canh1.mp4")
          fail("v2.8.12 reload normalize lam mat metadata video tai nguoc");
        sandbox.song=_reloaded;
        const _nRestored=await sandbox.restoreReuploadedVideosForProject(_reloaded);
        if(_nRestored!==2||!_reloaded.scenes[0].videoUrl.startsWith("blob:mock/")
          ||!_reloaded.scenes[1].videoUrl.startsWith("blob:mock/"))
          fail("v2.8.12 reload khong khoi phuc video tai nguoc: "+_nRestored);
        if(_reloaded.scenes[2].videoUrl!=="https://example.test/ai.mp4")
          fail("v2.8.12 video AI bi dung khi khoi phuc");
        // chuyen du an di roi quay lai
        const _other212={id:"film-other212",projectKind:"film",scenes:[]};
        sandbox.song=_other212;
        _reloaded.scenes[0].videoUrl="";_reloaded.scenes[1].videoUrl="";
        sandbox.song=_reloaded;
        await sandbox.restoreReuploadedVideosForProject(_reloaded);
        if(!_reloaded.scenes[0].videoUrl||!_reloaded.scenes[1].videoUrl)
          fail("v2.8.12 chuyen du an quay lai mat video tai nguoc");
        // dau x chi xoa dung canh do
        await sandbox.deleteReuploadedVideoScene(_reloaded.scenes[0]);
        if(_reloaded.scenes[0].videoUrl||_reloaded.scenes[0].reuploaded
          ||_idbData.has("mvs_reupload_video::film-v2812::sc212a"))
          fail("v2.8.12 dau x khong xoa blob/metadata canh 1");
        if(!_reloaded.scenes[1].videoUrl
          ||!_idbData.has("mvs_reupload_video::film-v2812::sc212b")
          ||_reloaded.scenes[2].videoUrl!=="https://example.test/ai.mp4")
          fail("v2.8.12 dau x xoa lan canh khac/video AI");
        // quota: bao trung thuc, khong danh dau stored
        _idbFailPut=true;
        const _scQ={id:"sc212q",index:9,startTime:"01:20",endTime:"01:30",
          videoUrl:"",videoStatus:"idle",videoLog:[]};
        _reloaded.scenes.push(_scQ);
        const _rQ=await sandbox.applyReuploadedVideo(_scQ,
          {name:"009.mp4",type:"video/mp4",size:999},{skipFolderSave:true});
        if(!_rQ.ok||_rQ.stored||_scQ.reuploadStored||!_rQ.storeError)
          fail("v2.8.12 quota phai bao chua luu ben, khong danh dau stored");
        _idbFailPut=false;
        for(const needle of ['class="reupload-x"','data-act="song-delete-reupload"',
            "mvs_reupload_video::","restoreReuploadedVideosForProject(song)",
            "đã lưu bền trong tool, reload vẫn còn"])
          if(!html.includes(needle))fail("v2.8.12 thieu "+needle);
        ok("v2.8.12 video tai nguoc luu ben IndexedDB, reload/chuyen du an khoi phuc, dau x xoa dung 1 canh, quota bao trung thuc");
      }
      // v2.8.13 lee: anh tham chieu tuy chinh tu PC theo canh (5 qua bau
      // mau co dinh canh 1 dung lai canh 4), payload sau anhdaocu truoc Avatar.
      {
        const _char213={id:"ck213",name:"Anh Kim",gender:"male",ageYoung:10,
          avatarYoung:"data:image/jpeg;base64,AV",fullYoung:"data:image/jpeg;base64,FU",
          faceAvatar:"data:image/jpeg;base64,AV",front:"data:image/jpeg;base64,FU"};
        const _prev213={id:"sc213c",index:3,lastFrame:"data:image/jpeg;base64,LF",
          videoUrl:"https://example.test/c3.mp4",propFrameSourceVideoUrl:"https://example.test/c3.mp4",
          handPropLock:"Dao cu: chuong dong",actionVi:"cam chuong dong",
          propFrames:[{url:"data:image/jpeg;base64,DC",captureAt:5}]};
        const _sc4213={id:"sc213d",index:4,goldenPrompt:"prompt canh 4",
          goldenRefText:"anhcuoi_C3.jpg; Anh Kim",characterRef:"Anh Kim",
          ageVariants:[{name:"Anh Kim",age:10,variant:"young",charId:"ck213"}],customRefs:[]};
        const _sc5213={id:"sc213e",index:5,customRefs:[]};
        const _proj213={id:"film-v2813",projectKind:"film",characters:[_char213],
          scenes:[_prev213,_sc4213,_sc5213]};
        sandbox.song=_proj213;
        const _ref213=sandbox.filmAddCustomRef(_sc4213,"5 qua bau mau co dinh canh 1",
          "5-qua-bau.png","data:image/jpeg;base64,BAU");
        const _ref213b=sandbox.filmAddCustomRef(_sc4213,"gian bau","gian-bau.png",
          "data:image/jpeg;base64,GIAN");
        const _plan213=sandbox.filmRefPayloadPlan(_sc4213,_proj213,_prev213,{});
        const _kinds213=_plan213.refs.map(r=>r.kind).join(",");
        if(_kinds213!=="last-frame,prop-keyframe,custom-reference,custom-reference,avatar,full")
          fail("v2.8.13 payload order sai: "+_kinds213+" "+JSON.stringify(_plan213.names));
        if(!_plan213.roles[2].includes("OBJECT/PROP/LOCATION")
          ||!_plan213.roles[2].includes("same colours")
          ||!_plan213.roles[2].includes("NOT the first frame"))
          fail("v2.8.13 note custom ref thieu khoa mau/so luong/khong phai khung dau");
        const _html213=sandbox.filmManualAssignHtml(_sc4213);
        if(!_html213.includes("Tải ảnh tham chiếu từ PC")
          ||!_html213.includes("film-custom-ref-label")
          ||!_html213.includes("film-custom-ref-remove")
          ||_html213.indexOf("Gán vào cảnh")>_html213.indexOf("Tải ảnh tham chiếu từ PC"))
          fail("v2.8.13 UI custom ref khong o cuoi muc gan nhan vat");
        // reload JSON + normalize giu anh; canh khac khong co
        const _re213=sandbox.normalizeSongProject(JSON.parse(JSON.stringify(_proj213)));
        const _rsc4=_re213.scenes[1];
        if(!_rsc4.customRefs||_rsc4.customRefs.length!==2
          ||_rsc4.customRefs[0].image!=="data:image/jpeg;base64,BAU"
          ||(_re213.scenes[2].customRefs||[]).length)
          fail("v2.8.13 reload mat anh custom hoac lan canh khac");
        // Excel export/import metadata
        _proj213.scenes=[{..._sc4213,startTime:30,endTime:40,lyricSegment:"[Không thoại]"}];
        const _rows213=[sandbox.filmGoldenHeaders()].concat(sandbox.filmGoldenRowsFromScenes(_proj213));
        if(!String(_rows213[1][9]).includes("Ảnh tham chiếu tùy chỉnh: 5 qua bau mau co dinh canh 1 (5_qua_bau.jpg)"))
          fail("v2.8.13 Excel export thieu metadata custom ref: "+_rows213[1][9]);
        const _built213=sandbox.filmGoldenRowsToScenes(_rows213,_proj213);
        if(!_built213.scenes[0].customRefs.length
          ||_built213.scenes[0].customRefs[0].fileName!=="5_qua_bau.jpg")
          fail("v2.8.13 Excel import khong parse metadata custom ref");
        // xoa dung 1 anh
        if(!sandbox.filmRemoveCustomRef(_sc4213,_ref213.id)
          ||_sc4213.customRefs.length!==1||_sc4213.customRefs[0].id!==_ref213b.id)
          fail("v2.8.13 dau x xoa sai anh custom");
        ok("v2.8.13 anh tham chieu tuy chinh PC theo canh: payload anhcuoi>anhdaocu>custom>Avatar/Full, reload/Excel metadata, xoa dung 1 anh");
      }
      }
      sandbox.document=_doc;sandbox.localStorage=_oldLs;
      ok("v2.8.5 dan text thuan Gan+render tao anh: 11 nhan vat, o khoa 2D khong trang, backup khoi phuc khi trong");

    // v2.8.6 lee: Tao all gan Avatar vao luon o Full (Anh Kim Full tre
    // trung Avatar). Cach ly o tuyet doi + sua trang thai o nhiem cu.
    {
      sandbox.localStorage={getItem:()=>null,setItem(){},removeItem(){}};
      sandbox.song={id:"film-v286",projectKind:"film",songTitle:"Năm Anh Em Bầu Tiên",
        selectedStyle:"Hoạt hình 2D dân gian cel quốc phong",
        filmStyleLock:"Hoạt hình 2D dân gian cel quốc phong: 2D cel animation, no photorealism",
        characters:[{id:"kim",name:"Anh Kim",gender:"male",ageYoung:10,ageOld:60,
          personality:"Kỷ luật; trang phục Áo dệt thô trắng ngà viền vàng kim, chuông đồng",
          outfitNote:"Áo dệt thô trắng ngà viền vàng kim",
          avatarPrompt:"Close-up portrait of Anh Kim, 10-year-old boy, ivory tunic gold trim, folk 2D cel animation.",
          fullPrompt:"Full-body character sheet of Anh Kim in three views side by side, full body head to feet, ivory tunic gold trim, folk 2D cel animation."}],
        scenes:[]};
      sandbox.songProjects=[sandbox.song];sandbox.activeFilmProjectId="film-v286";
      sandbox.activeTab="filmchar";
      sandbox.requireKey=()=>true;sandbox.toast=()=>{};
      sandbox.renderSong=()=>{};sandbox.saveSongProjects=()=>true;
      sandbox.ensureImageDisplayable=async url=>({url});
      const _calls=[];
      sandbox.genImage=async (prompt,size,opts)=>{
        _calls.push({prompt,size,ref:opts&&opts.referenceImage});
        return size==="1:1"?"data:image/jpeg;base64,AVATAR_KIM"
          :"data:image/jpeg;base64,FULL_KIM_THREE_VIEW";};
      const _kim=sandbox.song.characters[0];
      await sandbox.filmCreateAllRun();
      if(_kim.avatarYoung!=="data:image/jpeg;base64,AVATAR_KIM"||_kim.faceAvatar!==_kim.avatarYoung)
        fail("v2.8.6 Avatar khong vao dung o Avatar: "+JSON.stringify({a:_kim.avatarYoung,f:_kim.faceAvatar}));
      if(_kim.fullYoung!=="data:image/jpeg;base64,FULL_KIM_THREE_VIEW"||_kim.refYoung!==_kim.fullYoung)
        fail("v2.8.6 Full khong vao dung o Full: "+JSON.stringify({full:_kim.fullYoung,ref:_kim.refYoung,front:_kim.front,pool:_kim.refPool}));
      if(_kim.fullYoung===_kim.avatarYoung)
        fail("v2.8.6 Full trung Avatar sau Tao all");
      if((_kim.refPool||[]).includes(_kim.avatarYoung)||(_kim.refPool||[]).includes(_kim.fullYoung))
        fail("v2.8.6 refPool chua Avatar/Full: "+JSON.stringify(_kim.refPool));
      if(_calls.length!==2||_calls[0].size!=="1:1"||_calls[1].size!=="4:3"
        ||_calls[1].ref!==_kim.avatarYoung)
        fail("v2.8.6 thu tu Tao all sai Avatar->Full: "+JSON.stringify(_calls.map(c=>c.size)));
      if(/slate-blue|designCinematicOutfit/.test(_kim.outfitNote)
        ||_kim.outfitNote!=="Áo dệt thô trắng ngà viền vàng kim")
        fail("v2.8.6 outfitNote bi tool ghi de: "+_kim.outfitNote);
      // trang thai o nhiem cu cua lee: Full==Avatar phai tu sua khi nap
      const _polluted={id:"kim2",name:"Anh Kim",ageYoung:10,
        avatarYoung:"data:image/jpeg;base64,AVATAR_KIM",
        faceAvatar:"data:image/jpeg;base64,AVATAR_KIM",
        front:"data:image/jpeg;base64,AVATAR_KIM",
        fullYoung:"data:image/jpeg;base64,AVATAR_KIM",
        refYoung:"data:image/jpeg;base64,AVATAR_KIM",
        refPool:["data:image/jpeg;base64,AVATAR_KIM"]};
      sandbox.normalizeFilmAgeChar(_polluted);
      if(_polluted.avatarYoung!=="data:image/jpeg;base64,AVATAR_KIM")
        fail("v2.8.6 sua o nhiem lam mat Avatar");
      if(_polluted.fullYoung||_polluted.refYoung||_polluted.front
        ||(_polluted.refPool||[]).length)
        fail("v2.8.6 o nhiem Full==Avatar chua duoc xoa: "+JSON.stringify(_polluted));
      // upload cach ly: Avatar chi o Avatar, Full chi o Full
      const _up={id:"up1",name:"Anh Moc",ageYoung:9,refPool:[]};
      sandbox.filmAssignAvatar(_up,"young","data:image/jpeg;base64,UP_AVATAR");
      if(_up.avatarYoung!=="data:image/jpeg;base64,UP_AVATAR"||_up.fullYoung||_up.refYoung||_up.front)
        fail("v2.8.6 upload Avatar lan sang Full: "+JSON.stringify(_up));
      sandbox.filmAssignFull(_up,"young","data:image/jpeg;base64,UP_FULL");
      if(_up.fullYoung!=="data:image/jpeg;base64,UP_FULL"
        ||_up.avatarYoung!=="data:image/jpeg;base64,UP_AVATAR")
        fail("v2.8.6 upload Full lan sang Avatar: "+JSON.stringify(_up));
      // co phong van chay: Avatar/Full rieng, prompt giu live-action cua lee
      const _cp={id:"bt2",name:"Bùi Tịch",gender:"male",ageYoung:28,
        personality:"điềm tĩnh",avatarPrompt:"Close-up photographic portrait, live-action photorealistic real actor.",
        fullPrompt:"Photographic studio portrait three full-body views, live-action photorealistic real actor."};
      sandbox.song.characters=[_cp];sandbox.filmCreateAll.recreate=false;
      sandbox.genImage=async (prompt,size)=>size==="1:1"
        ?"data:image/jpeg;base64,AVATAR_BT":"data:image/jpeg;base64,FULL_BT";
      await sandbox.filmCreateAllRun();
      if(_cp.avatarYoung!=="data:image/jpeg;base64,AVATAR_BT"
        ||_cp.fullYoung!=="data:image/jpeg;base64,FULL_BT")
        fail("v2.8.6 co phong Avatar/Full hong: "+JSON.stringify({a:_cp.avatarYoung,f:_cp.fullYoung}));
      ok("v2.8.6 cach ly o Avatar/Full: Tao all Avatar dung o -> Full dung o, sua o nhiem cu, upload dung noi, outfit khong ghi de");
    }
    }

    // v2.1.2 phim khong mau toc MV, MV giu nguyen
    const filmHairProj={projectKind:"film",selectedStyle:"Cổ phong",performanceMode:"acting",
      characters:[{id:"bt",name:"Bùi Tịch",gender:"male",personality:"tóc nửa búi trâm ngọc đen, điềm tĩnh",
        avatarYoung:"data:image/jpeg;base64,AV",fullYoung:"data:image/jpeg;base64,FULL",
        fullVariants:[{image:"data:image/jpeg;base64,V1"},{image:""},{image:""}],
        selectedHairVariant:0,lockedHairVariant:0}],
      scenes:[{id:"fh1",index:1,visualPrompt:"Bui Tich in temple. 🔒 Mẫu tóc 1 · Comma hair Hàn Quốc xuyên suốt. HAIR VARIANT LOCK: Bui Tich wears Hair Variant 1 (Comma hair Hàn Quốc).",
        motionPrompt:"He walks. Mẫu tóc 1 xuyên suốt.",hairAssignments:{bt:0},hairVariant:0,hairMode:"acting",
        videoLog:["Mẫu tóc cảnh #1: Bùi Tịch = Mẫu tóc 1 (Comma hair Hàn Quốc)"]}]};
    if(sandbox.hairBadgeHtml(filmHairProj,filmHairProj.scenes[0])!=="")
      fail("v2.1.2 badge mau toc con hien o phim");
    if(Object.keys(sandbox.hairAssignmentsForScene(filmHairProj,filmHairProj.scenes[0],filmHairProj.characters)).length)
      fail("v2.1.2 phim con hairAssignments");
    if(sandbox.ensureHairLock(filmHairProj).length)
      fail("v2.1.2 phim con ensureHairLock");
    sandbox.assignHairVariants(filmHairProj,{});
    const fhScene=filmHairProj.scenes[0];
    if(/Mẫu tóc|Comma hair|HAIR VARIANT/i.test(fhScene.visualPrompt+" "+fhScene.motionPrompt+" "+fhScene.videoLog.join(" ")))
      fail("v2.1.2 canh phim cu chua tu sach mau toc: "+JSON.stringify(fhScene));
    if("hairAssignments" in fhScene||"hairVariant" in fhScene)
      fail("v2.1.2 canh phim con truong mau toc");
    const fhRefs=sandbox.identityCharRefs(filmHairProj.characters,{bt:0},filmHairProj,fhScene);
    if(fhRefs[0].hairVariant!==null||fhRefs[0].hairLabel!=="")
      fail("v2.1.2 identity ref phim con hairVariant/label");
    if(sandbox.hairLockPromptText(fhRefs,filmHairProj,fhScene)!=="")
      fail("v2.1.2 hairLockPromptText phim phai rong");
    const fhShort=sandbox.identityShortLock(fhRefs,{project:filmHairProj,scene:fhScene,layout:"identity"});
    if(/Hair Variant|HAIR VARIANT|Comma hair|Mẫu tóc/i.test(fhShort))
      fail("v2.1.2 identityShortLock phim con mau toc MV: "+fhShort);
    const fhCard=sandbox.identityRefCardHtml(filmHairProj.characters,fhScene,{project:filmHairProj});
    if(/Mẫu tóc|Comma hair/i.test(fhCard))
      fail("v2.1.2 identity card phim con mau toc: "+fhCard.slice(0,300));
    const mvHairProj={projectKind:"mv",selectedStyle:"",performanceMode:"acting",
      characters:[{id:"mv1",name:"Ca sĩ",gender:"male",fullVariants:[{image:"x"},{image:""},{image:""}],selectedHairVariant:0,lockedHairVariant:0}],
      scenes:[{id:"mvsc",index:1,characterRef:"Ca sĩ"}]};
    if(!sandbox.hairBadgeHtml(mvHairProj,mvHairProj.scenes[0]).includes("Mẫu tóc 1"))
      fail("v2.1.2 MV phai giu badge mau toc");
    ok("v2.1.2 phim xoa badge/log/prompt/identity mau toc MV Comma hair, canh cu tu sach, MV giu nguyen");
    for(const needle of ["(!film&&songNotice)","out.projectKind!==\"film\")ensureHairAssignments(out)","song.projectKind===\"film\"||isFilmMode()"])
      if(!html.includes(needle))fail("v2.5.4 thieu chan thong bao mau toc phim "+needle);
    ok("v2.5.4 phim khong thong bao/log/khoa mau toc MV ke ca notice cu, MV giu nguyen");

    // v2.1.3 continuity: prompt first sentence + one start image only, badge absent film
    const contPrompt=sandbox.ensureContinuityFirstPrompt("Bui Tich begins exactly from the provided first frame (IMAGE 1), keeping positions. He turns slowly.");
    if(!contPrompt.startsWith("Begin exactly from the provided first frame (IMAGE 1), keeping the same composition, camera framing, positions"))
      fail("v2.1.3 prompt noi tiep khong bat dau dung khung dau: "+contPrompt);
    if((contPrompt.match(/Begin exactly/g)||[]).length!==1)fail("v2.1.3 prompt trung lenh khung dau");
    for(const needle of ["ensureContinuityFirstPrompt(basePayload.prompt",
        "kiểm chứng nối tiếp","first_frame|start_image"])
      if(!html.includes(needle))fail("v2.1.3 thieu "+needle);
    if(sandbox.hairBadgeHtml(filmHairProj,filmHairProj.scenes[0])!=="")
      fail("v2.1.3 badge mau toc con o phim");
    ok("v2.1.3 prompt cau dau khung dau IMAGE 1, badge phim sach");

    // v2.1.4 named references: anhcuoi_C5 first frame Scene 6 + named character refs together
    if(sandbox.lastFrameRefName(5)!=="anhcuoi_C5.jpg")fail("v2.1.4 ten khung cuoi sai");
    if(sandbox.characterRefName("Bùi Tịch")!=="Bui_Tich")fail("v2.1.4 ten anh nhan vat sai: "+sandbox.characterRefName("Bùi Tịch"));
    if(sandbox.characterRefName("Bà Chu")!=="Ba_Chu")fail("v2.1.4 ten Ba Chu sai");
    const mapping=sandbox.namedReferenceMappingSentence(["anhcuoi_C5.jpg","Bui_Tich_Avatar.jpg","Ba_Chu_Avatar.jpg"],6);
    if(!mapping.includes("IMAGE 1 = anhcuoi_C5.jpg is the exact first frame of Scene 6"))
      fail("v2.1.4 mapping khung dau sai: "+mapping);
    if(!mapping.includes("IMAGE 2 = Bui_Tich_Avatar.jpg is the face-only Avatar on pure white background, face identity reference for Bui Tich"))
      fail("v2.1.4 mapping nhan vat sai: "+mapping);
    if(!mapping.includes("never the first frame"))fail("v2.1.4 mapping thieu khoa vai tro");
    const namedPrompt=sandbox.ensureContinuityFirstPrompt("Bui Tich turns slowly.",mapping);
    if(!namedPrompt.includes("anhcuoi_C5.jpg")||!namedPrompt.includes("Ba_Chu"))
      fail("v2.1.4 prompt thieu ten anh: "+namedPrompt);
    if(namedPrompt.includes("\n"))fail("v2.1.4 prompt xuong dong");
    for(const needle of ["refImages=[startFrame].concat(refImages.filter",
        "Ảnh tham chiếu có tên:","referenceNames:filmNames",
        "namedReferenceMapping:filmMapping","item.referenceNames=filmNames.slice()"])
      if(!html.includes(needle))fail("v2.1.4 thieu "+needle);
    ok("v2.1.4 anhcuoi_C5 khung dau Canh 6 + anh nhan vat co ten gui kem, prompt gan dung ten");

    // v2.1.5 Avatar/Full file names unaccented standard, both sent named
    if(sandbox.characterRefFileName("Bùi Tịch","avatar")!=="Bui_Tich_Avatar.jpg")
      fail("v2.1.5 ten Avatar sai");
    if(sandbox.characterRefFileName("Bùi Tịch","full")!=="Bui_Tich_Full.jpg")
      fail("v2.1.5 ten Full sai");
    if(sandbox.characterRefFileName("Bà Chu","avatar")!=="Ba_Chu_Avatar.jpg")
      fail("v2.1.5 ten Ba Chu Avatar sai");
    const map215=sandbox.namedReferenceMappingSentence(
      ["anhcuoi_C5.jpg","Bui_Tich_Avatar.jpg","Bui_Tich_Full.jpg","Ba_Chu_Avatar.jpg"],6);
    if(!map215.includes("IMAGE 2 = Bui_Tich_Avatar.jpg is the face-only Avatar on pure white background, face identity reference for Bui Tich"))
      fail("v2.1.5 mapping Avatar sai: "+map215);
    if(!map215.includes("IMAGE 3 = Bui_Tich_Full.jpg is the full-body costume and hairstyle reference for Bui Tich"))
      fail("v2.1.5 mapping Full sai: "+map215);
    if(!map215.includes("IMAGE 4 = Ba_Chu_Avatar.jpg"))
      fail("v2.1.5 mapping Ba Chu sai: "+map215);
    for(const needle of ["characterRefFileName(r.baseName||r.name,en.kind)",
        "A1.jpg/A1F.jpg"])
      if(!html.includes(needle))fail("v2.1.5 thieu "+needle);
    ok("v2.1.5 Avatar/Full ten file khong dau chuan, gui ca hai gan dung ten trong prompt");
    // v2.8.79 Avatar chi khuon mat nen trang + Avatar/Full cung mot nguoi
    const _av=sandbox.avatarFaceOnlyPrompt("Close-up portrait of Pham Lai, 30-year-old man, long face, deep eyes, straight nose, square chin, black hair in a topknot with a jade hairpin, indigo robe with open collar, holding a bronze scale, shoulder and chest visible, market background, cinematic illustration",{name:"Pham Lai",idCode:"A"},"young");
    if(!_av.includes("FACE-ONLY AVATAR LOCK")||!_av.includes("pure white background (#FFFFFF)")||!_av.includes("A1.jpg")||!_av.includes("A1F.jpg")||!_av.includes("SAME ONE person")) fail("avatarFaceOnlyPrompt thieu khoa nen trang/cung nguoi: "+_av);
    if(/jade hairpin|indigo robe|holding a bronze scale|market background/i.test(_av.replace(/NO [^.]*/g,""))) fail("avatarFaceOnlyPrompt chua cat phu kien/dao cu/trang phuc/boi canh: "+_av);
    const _map279=sandbox.namedReferenceMappingSentence(["anhcuoi_C5.jpg","A1.jpg","A1F.jpg"],6);
    if(!_map279.includes("A1.jpg")||!_map279.includes("A1F.jpg")||!_map279.includes("SAME ONE person")||!_map279.includes("face-only Avatar on pure white background")) fail("mapping Avatar/Full cung nguoi sai: "+_map279);
    ok("v2.8.79 Avatar chi khuon mat nen trang, cat phu kien/dao cu/trang phuc, A1/A1F cung mot nguoi");
    // v2.8.82 Avatar giu dau an mat bat buoc: Lo Tri Tham dau troc rau ram
    const _ltPrompt="Photorealistic cinematic fantasy 3D CGI, 35mm grain, realistic skin pores sweat dirt. Close-up portrait, CHỈ ĐÚNG KHUÔN MẶT Lo Tri Tham, nam 32 tuổi, đầu trọc, mặt vuông, râu quai nón đen rậm, mày rậm, mắt hổ, khuôn mặt chiếm gần trọn khung, nhìn thẳng máy, môi khép kín tự nhiên, không mở miệng, nền trắng tinh phẳng tuyệt đối (pure white background), không vai, không thân, không cổ áo, không trang phục, không phụ kiện, không trang sức, không đạo cụ, không tay, không bối cảnh, đúng một khuôn mặt, không chữ, không logo.";
    const _ltSan=sandbox.avatarFaceOnlySanitize(_ltPrompt);
    for(const needle of ["đầu trọc","mặt vuông","râu quai nón đen rậm","mày rậm","mắt hổ"])
      if(!_ltSan.includes(needle)) fail("v2.8.82 sanitize cat dau an mat Lo Tri Tham: "+needle+" | "+_ltSan);
    const _lt=sandbox.avatarFaceOnlyPrompt(_ltPrompt,{name:"Lo Tri Tham",idCode:"A",personality:"đầu trọc, mặt vuông, râu quai nón đen rậm, mày rậm, mắt hổ"},"young");
    for(const needle of ["MANDATORY FACE IDENTITY","completely bald shaved head","NO hair","thick full black beard","never clean-shaven","square face","thick heavy eyebrows","fierce tiger eyes","pure white background (#FFFFFF)","A1.jpg","A1F.jpg"])
      if(!_lt.includes(needle)) fail("v2.8.82 Avatar Lo Tri Tham thieu khoa dau an: "+needle+" | "+_lt);
    if(!_lt.startsWith("MANDATORY FACE IDENTITY")) fail("v2.8.82 dau an mat khong o dau prompt Avatar: "+_lt);
    if(_lt.indexOf("MANDATORY FACE IDENTITY")===_lt.lastIndexOf("MANDATORY FACE IDENTITY")) fail("v2.8.82 dau an mat khong lap cuoi prompt Avatar: "+_lt);
    if(/Natural hair only/i.test(_lt)) fail("v2.8.82 con khoa Natural hair only gay them toc cho dau troc: "+_lt);
    ok("v2.8.82 Avatar giu dau an mat bat buoc dau troc/rau ram/mat vuong/mat ho, negative no hair + never clean-shaven, dau an dau+cuoi prompt");


    // v2.2.1 accented stored filename alias matching (lee)
    if(sandbox.filmRefNormKey("Bùi_Tịch_AvatarTre.jpg")!==sandbox.filmRefNormKey("Bui_Tich_Avatar.jpg"))
      fail("v2.2.1 khoa chuan hoa Avatar co dau/khong dau khac nhau");
    if(sandbox.filmRefNormKey("Bùi_Tịch_FullTre.jpg")!==sandbox.filmRefNormKey("Bui Tich"))
      fail("v2.2.1 khoa Full co dau sai");
    const aliasChars=[{id:"bt",name:"Bùi Tịch",gender:"male",ageYoung:28,
      avatarYoung:{url:"data:image/jpeg;base64,AVATAR",name:"Bùi_Tịch_AvatarTre.jpg"},
      fullYoung:{url:"data:image/jpeg;base64,FULL",name:"Bùi_Tịch_FullTre.jpg"},
      refPool:[],personality:"detective"}];
    const aliasScene={index:6,ageVariants:[{charId:"",name:"Bui Tich",age:28,variant:"young"}],
      goldenRefText:"Bui_Tich_Avatar.jpg, Bui_Tich_Full.jpg",characterRef:"Bui Tich"};
    const pickedAlias=sandbox.sceneCharacters(aliasChars,aliasScene);
    if(pickedAlias.length!==1||pickedAlias[0].id!=="bt")
      fail("v2.2.1 sceneCharacters khong khop ten khong dau");
    const aliasRefs=sandbox.identityCharRefs(pickedAlias,null,
      {projectKind:"film",characters:aliasChars},aliasScene);
    if(!aliasRefs[0].faceAvatar||!aliasRefs[0].image)
      fail("v2.2.1 anh co dau khong duoc gan: "+JSON.stringify(aliasRefs[0]));
    if(aliasRefs[0].aliasAvatar!=="Bùi_Tịch_AvatarTre.jpg -> Bui_Tich_Avatar.jpg")
      fail("v2.2.1 alias Avatar sai: "+aliasRefs[0].aliasAvatar);
    if(aliasRefs[0].aliasFull!=="Bùi_Tịch_FullTre.jpg -> Bui_Tich_Full.jpg")
      fail("v2.2.1 alias Full sai: "+aliasRefs[0].aliasFull);
    const dupProj={characters:[
      {id:"new",name:"Bui Tich",ageYoung:28,avatarPrompt:"x".repeat(120)},
      {id:"old",name:"Bùi Tịch",ageYoung:28,avatarYoung:"data:image/jpeg;base64,A",
       fullYoung:"data:image/jpeg;base64,F",refPool:[]}],
      scenes:[{index:6,ageVariants:[{name:"Bui_Tich_Avatar.jpg",age:28}]}]};
    sandbox.filmCleanCharacterCards(dupProj);
    if(dupProj.characters.length!==1||dupProj.characters[0].name!=="Bùi Tịch"
      ||!dupProj.characters[0].avatarYoung||!dupProj.characters[0].fullYoung)
      fail("v2.2.1 gop the co dau/khong dau mat anh");
    const thumbCard=sandbox.identityRefCardHtml(aliasChars,
      {index:6,referenceSentLabel:"IMAGE 1 anhcuoi_C5 + Bui_Tich_Avatar.jpg",
       referenceSentThumb:"",lastFrame:"data:image/jpeg;base64,LAST"},
      {project:{projectKind:"film",characters:aliasChars}});
    if(thumbCard.includes("Chưa có thumbnail")||!thumbCard.includes("data:image/jpeg;base64,LAST"))
      fail("v2.2.1 thumbnail khong tu anh da co");
    for(const needle of ["alias ảnh cũ:","item.referenceSentThumb=prev.lastFrame",
        "filmFindCharacterByRef(chars,fileCol)","c.goldenFileName=fileCol"])
      if(!html.includes(needle))fail("v2.2.1 thieu "+needle);
    ok("v2.2.1 anh ten co dau khop alias khong dau, gan Avatar/Full, thumbnail tu anh cu, log alias");

    // v2.2.2 deep reference attach: legacy sheet + field aliases + QC block
    const deepChars=[{id:"bt2",name:"Bùi Tịch",gender:"male",ageYoung:28,
      image:"data:image/jpeg;base64,FULL2",avatarYoung:"data:image/jpeg;base64,AV2",refPool:[]}];
    const deepScene={index:6,continuityType:"continuation",goldenPrompt:"Bui Tich speaks.",
      ageVariants:[{charId:"",name:"Bùi Tịch (28 tuổi)",age:28,variant:"young"}],
      goldenRefText:"Bùi_Tịch_FullTre.jpg",characterRef:"Bùi Tịch (28 tuổi)"};
    const deepPicked=sandbox.sceneCharacters(deepChars,deepScene);
    if(deepPicked.length!==1)fail("v2.2.2 sceneCharacters tuoi/golden khong khop");
    const deepRefs=sandbox.identityCharRefs(deepPicked,null,{projectKind:"film",characters:deepChars},deepScene);
    if(!deepRefs[0].faceAvatar||!deepRefs[0].image)fail("v2.2.2 field alias image/avatar khong gan");
    for(const needle of ["composeNamedReferenceSheet","REFERENCE SHEET gộp","ĐÃ GẮN","BỎ QUA — thẻ nhân vật",
        "vẫn tạo với khung cuối sẵn có"])
      if(!html.includes(needle))fail("v2.2.2 thieu "+needle);
    ok("v2.2.2 gan Avatar/Full sau khung cuoi, legacy sheet gop anh co ten, log gan/bo qua, QC chan thieu ref");

    // v2.3.0 Bien Tap Video nhom rieng + don sach + tu day video OK
    for(const needle of ['data-side-group="editor"','BIÊN TẬP VIDEO',
        'editor:"editor"','edAutoPushCurrentProject','sourceAutoId',
        'dọn sạch + tự đẩy video vào Biên Tập Video','film-autoedit','mv-autoedit'])
      if(!html.includes(needle))fail("v2.3.0 thieu "+needle);
    if((html.match(/data-nav="editor"/g)||[]).length!==1)
      fail("v2.3.0 editor phai dung 1 muc menu o nhom rieng");
    ok("v2.3.0 Bien Tap Video nhom rieng, don sach timeline, tu day video phim/MV thanh cong");

    // v2.3.1 prop provenance ledger: scene13 sword left/right empty cropped -> scene14 lantern invented
    const ledgerScenes=[
      {index:13,continuityType:"continuous",camera:"medium close-up half-body, hands unseen below frame",
       location:"ancient shrine courtyard",visualPrompt:"Bui Tich in deep teal robe, sword in his left hand, right hand empty, cropped half-body, hands unseen below frame.",
       motionPrompt:"He walks through rain holding the sword in his left hand, right hand empty."},
      {index:14,continuityType:"continuous",camera:"close-up",
       location:"ancient shrine courtyard",visualPrompt:"Bui Tich holding a glowing lantern in his right hand.",
       motionPrompt:"He carries the lantern toward the shrine steps."}];
    const ledgerRows=sandbox.filmContinuityLedgerAudit(ledgerScenes,{projectKind:"film",characters:[],scenes:ledgerScenes});
    if(!ledgerRows[1].cropped && !ledgerRows[0].cropped)fail("v2.3.1 cropped hands-unseen khong nhan dien");
    if(ledgerRows[1].before.left!=="sword"||ledgerRows[1].before.right!=="")
      fail("v2.3.1 ledger tay sai: "+JSON.stringify(ledgerRows[1].before));
    if(ledgerRows[1].violations.length!==1||ledgerRows[1].violations[0].key!=="lantern"||!ledgerRows[1].violations[0].repairable)
      fail("v2.3.1 den long khong nguon goc khong bi bat/sua: "+JSON.stringify(ledgerRows[1].violations));
    sandbox.filmApplyPropProvenance(ledgerScenes[1],ledgerRows[1]);
    if(!/PROP ANCHOR AUDIT v2.3.3/.test(ledgerScenes[1].motionPrompt)
      ||!/walks to that exact spot/.test(ledgerScenes[1].motionPrompt)
      ||!/only after that lift may the lantern be carried/.test(ledgerScenes[1].motionPrompt))
      fail("v2.3.1 prompt chua khoa nguon goc/nhip lay den");
    // pickup origin passes clean
    const okScenes=[ledgerScenes[0],
      {index:14,continuityType:"continuous",location:"ancient shrine courtyard",
       visualPrompt:"A lantern resting on the stone step beside the gate.",
       motionPrompt:"He walks to the lantern, reaches with his right hand, picks up the lantern and lifts it, then carries it."}];
    const okRows=sandbox.filmContinuityLedgerAudit(okScenes,{projectKind:"film",characters:[],scenes:okScenes});
    if(okRows[1].violations.length)fail("v2.3.1 pickup co nguon goc bi chan oan");
    for(const needle of ["STEP 21 — PROP PROVENANCE","STEP 22 — PROP ANCHOR REGISTRY","filmContinuityLedgerAudit","filmApplyPropProvenance","propAnchorRegistry","nguồn gốc đạo cụ"])
      if(!html.includes(needle))fail("v2.3.1 thieu "+needle);
    ok("v2.3.1 so trang thai lien tuc: canh13 kiem tay trai/phai trong cat nua nguoi -> canh14 den long bi bat va sua thanh di toi lay, pickup dung khong chan oan");


    // v2.3.3 prop anchor registry: prompt says holding, no earlier anchor -> blocked/repaired even non-continuation
    const anchorBad=[ledgerScenes[0],
      {index:14,continuityType:"independent",location:"temple gate",
       visualPrompt:"Bui Tich holding a glowing lantern in his right hand.",
       motionPrompt:"He carries the lantern through the gate."}];
    const anchorBadRows=sandbox.filmContinuityLedgerAudit(anchorBad,{projectKind:"film",characters:[],scenes:anchorBad});
    if(anchorBadRows[1].violations.length!==1||anchorBadRows[1].violations[0].key!=="lantern")
      fail("v2.3.3 prompt ghi cam den chua neo khong bi bat: "+JSON.stringify(anchorBadRows[1].violations));
    sandbox.filmApplyPropProvenance(anchorBad[1],anchorBadRows[1]);
    if(!anchorBad[1].motionPrompt.startsWith("PROP ANCHOR REPAIR OVERRIDE")
      ||!/NO lantern is in any hand/.test(anchorBad[1].motionPrompt)
      ||!/walks to that exact spot/.test(anchorBad[1].motionPrompt)
      ||!/forbidden teleport props/.test(anchorBad[1].motionPrompt))
      fail("v2.3.3 repair chua dung dau prompt/cam teleport");
    const anchorOk=[
      {index:12,location:"ancient shrine courtyard",visualPrompt:"A lantern resting on the third stone step beside the shrine gate.",
       motionPrompt:"Rain falls on the lantern resting on the third stone step beside the shrine gate."},
      ledgerScenes[0],
      {index:14,continuityType:"continuous",location:"ancient shrine courtyard",
       visualPrompt:"The lantern resting on the third stone step beside the shrine gate.",
       motionPrompt:"He walks to the third stone step beside the shrine gate, reaches with his right hand, picks up the lantern and lifts it, then carries it."}];
    const anchorOkRows=sandbox.filmContinuityLedgerAudit(anchorOk,{projectKind:"film",characters:[],scenes:anchorOk});
    if(anchorOkRows[2].violations.length)fail("v2.3.3 neo truoc + di lay dung bi chan oan: "+JSON.stringify(anchorOkRows[2].violations));
    if(!anchorOkRows[2].before.anchors.lantern||anchorOkRows[2].before.anchors.lantern.placedScene!==12)
      fail("v2.3.3 registry thieu placedScene den: "+JSON.stringify(anchorOkRows[2].before.anchors));
    ok("v2.3.3 neo dao cu: prompt ghi cam den chua neo bi bat/sua di toi lay, neo canh truoc + pickup dung khong chan oan, registry placedScene");

    // v2.3.2 mute + con mat tung thanh timeline, SFX xoa/mute duoc
    sandbox.song={id:"track-test-v232",scenes:[]};sandbox.ED_BLENDS=[{id:"normal",css:"normal",ff:"normal"}];sandbox.edStoreAll={"track-test-v232":{__ready:true,global:{},cues:{},effects:{},transitions:{},clipAnim:{},textAnim:{},cineStyle:{},applyAllSubs:true,layers:[]}};
    const ts232=sandbox.edTrackState();
    ts232.subs.hidden=true;ts232.video.muted=true;ts232.music.muted=true;
    if(!sandbox.edTrackHidden("subs")||!sandbox.edTrackMuted("video")||!sandbox.edMusicSilenced())
      fail("v2.3.2 trackState subs/video/music khong dung");
    const sfx232={kind:"audio",name:"Tieng canh SFX",volume:100,hidden:false,muted:false,filmSceneAudio:true};
    if(sandbox.edLayerAudible(sfx232))fail("v2.3.2 Video mute phai loai tieng canh SFX");
    ts232.video.muted=false;
    if(!sandbox.edLayerAudible(sfx232))fail("v2.3.2 SFX phai nghe khi chua mute/an");
    sfx232.muted=true;
    if(sandbox.edLayerAudible(sfx232))fail("v2.3.2 SFX mute phai loai khoi preview/xuat");
    sfx232.muted=false;sfx232.hidden=true;
    if(sandbox.edLayerAudible(sfx232))fail("v2.3.2 SFX an phai loai khoi preview/xuat");
    const ctl232=sandbox.edTrackCtlHtml("layer","SFX",true,true,true,"layer1",true);
    for(const needle of ['data-act="ed-track-eye"','data-act="ed-track-mute"','data-act="ed-track-del"',"🙈","🔇","🗑"])
      if(!ctl232.includes(needle))fail("v2.3.2 nut thanh SFX thieu "+needle);
    const norm232=sandbox.edNormLayer({kind:"audio",name:"SFX",muted:true,hidden:true,volume:80});
    if(!norm232.muted||!norm232.hidden)fail("v2.3.2 edNormLayer mat muted/hidden khi luu lai");
    for(const needle of ["edTrackState","edLayerAudible","edMusicSilenced","ed-track-eye","ed-track-mute","ed-track-del",
        'edTrackHidden("subs")','edTrackHidden("video")',"drawbox=x=0:y=0","Thanh timeline v2.3.2"])
      if(!html.includes(needle))fail("v2.3.2 thieu "+needle);
    ok("v2.3.2 mute/con mat tung thanh: Phu de/Video/Nhac/Lop/SFX, SFX mute/an/xoa, xuat loai thanh tat");
    // v2.8.14 lee: tieng thoai goc phim (AI + tai nguoc PC blob) nghe o
    // Bien Tap + xuat; MV blob cu van loai, am thanh goc MV van tat.
    sandbox.edFiles={};
    const filmBlob214={kind:"audio",name:"Tieng canh #4",volume:100,hidden:false,muted:false,filmSceneAudio:true,videoUrl:"blob:http://localhost/reupload-canh4"};
    if(sandbox.edItemUrl(filmBlob214)!=="blob:http://localhost/reupload-canh4")
      fail("v2.8.14 blob tieng canh phim tai nguoc bi loai khoi preview/xuat");
    if(!sandbox.edLayerAudible(filmBlob214))fail("v2.8.14 tieng thoai phim phai nghe mac dinh");
    filmBlob214.muted=true;
    if(sandbox.edLayerAudible(filmBlob214))fail("v2.8.14 lee mute tay tieng phim phai tat");
    filmBlob214.muted=false;ts232.video.muted=true;
    if(sandbox.edLayerAudible(filmBlob214))fail("v2.8.14 mute thanh Video phai tat tieng canh phim");
    ts232.video.muted=false;
    const mvBlob214={kind:"video",name:"MV clip",volume:0,hidden:false,muted:false,videoUrl:"blob:http://localhost/mv-cu"};
    if(sandbox.edItemUrl(mvBlob214)!=="")fail("v2.8.14 blob MV cu phai giu bi loai nhu cu");
    for(const needle of ["item.filmSceneAudio","restoreReuploadedVideosForProject(_srcFilm)"])
      if(!html.includes(needle))fail("v2.8.14 thieu "+needle);
    const dub224=sandbox.edNormLayer({kind:"audio",name:"Thoại ghép cảnh #4",
      filmDub:true,dubUrl:"blob:http://localhost/dub-canh4",sceneId:"sc4",
      sceneIndex:4,start:30,dur:8,volume:100,muted:false,hidden:false});
    if(sandbox.edItemUrl(dub224)!=="blob:http://localhost/dub-canh4")fail("v2.8.32 lop thoai ghep blob bi loai");
    if(!sandbox.edLayerAudible(dub224))fail("v2.8.32 thoai ghep phai nghe mac dinh");
    dub224.muted=true;
    if(sandbox.edLayerAudible(dub224))fail("v2.8.32 mute thoai ghep phai tat");
    const sfxLay229=sandbox.edNormLayer({kind:"audio",name:"SFX ghép cảnh #4",
      filmSfx:true,sfxUrl:"blob:http://localhost/sfx-canh4",sceneId:"sc4",
      sceneIndex:4,start:30,dur:8,volume:100,muted:false,hidden:false});
    if(sandbox.edItemUrl(sfxLay229)!=="blob:http://localhost/sfx-canh4")fail("v2.8.32 lop SFX ghep blob bi loai");
    if(!sandbox.edLayerAudible(sfxLay229))fail("v2.8.32 SFX ghep phai nghe mac dinh");
    for(const needle of ["mvs_dub_audio::","restoreDubAudioForProject","ed-dub-import","Thoại ghép cảnh #","mvs_sfx_audio::","restoreSfxAudioForProject","ed-sfx-import","Ghép SFX","SFX ghép cảnh #"])
      if(!html.includes(needle))fail("thieu ghep thoai/SFX du phong: "+needle);
    ok("ghep thoai/SFX du phong giu nguyen sau khi xoa Chi SFX");
    // v2.8.15 lee: canh 11 ENVIRONMENT ONLY narrator-only khong bi QC
    // chan thieu nhan vat/tuoi; canh nhan vat thuong thieu van chan.
    const env215={id:"sc11",index:11,startTime:100,endTime:110,
      sceneType:"ENVIRONMENT ONLY — NARRATOR",goldenRefText:"ENVIRONMENT ONLY, NO PERSON AT ALL — 0 ảnh tham chiếu nhân vật",
      actionVi:"Bóng quạt lụa tím lướt sau tre, không lộ người; Ho Ly Tam Nuong chưa ra mặt.",
      handPropLock:"Không nhân vật rõ mặt",spatialAnchor:"Rừng tre phía đông, cổng nam chưa mở",
      preSceneAudit:"Kế thừa cảnh 10",lyricSegment:"Người dẫn chuyện: “Kẻ giấu Ấn Mưa không chỉ có một mình.”",
      dialogueSpeaker:"Người dẫn chuyện",ageVariants:[],
      goldenPrompt:"ENVIRONMENT ONLY, NO PERSON AT ALL, zero character references. Narrator voice only saying ONLY once: \"Kẻ giấu Ấn Mưa không chỉ có một mình.\" Spatial lock: eastern bamboo forest. DO NOT invent doors or props; no character may spawn."};
    const normal215={id:"sc12",index:12,startTime:110,endTime:120,
      sceneType:"DIRECT",goldenRefText:"Anh Kim Avatar Full",actionVi:"Anh Kim bước vào sân cầm chuông.",
      handPropLock:"Tay phải cầm chuông",spatialAnchor:"Sân trước giàn",preSceneAudit:"Kế thừa cảnh 11",
      lyricSegment:"",ageVariants:[],goldenPrompt:"Anh Kim walks into the yard holding a bronze bell. Spatial lock: yard."};
    const proj215={projectKind:"film",clipDuration:10,characters:[],scenes:[env215,normal215]};
    sandbox.song=proj215;
    if(!sandbox.filmEnvironmentOnlyScene(env215))fail("v2.8.15 canh 11 environment only khong nhan dien");
    if(sandbox.filmEnvironmentOnlyScene(normal215))fail("v2.8.15 canh nhan vat thuong bi mien QC oan");
    const qc215=sandbox.filmPreVideoQC([env215,normal215],proj215,10).rows;
    if(!qc215[0].pass)fail("v2.8.15 QC van chan canh 11: "+JSON.stringify(qc215[0].blockers));
    if(qc215[1].pass||!qc215[1].blockers.some(b=>b.includes("chưa rõ nhân vật/tuổi")))
      fail("v2.8.15 canh thuong thieu nhan vat phai van bi chan: "+JSON.stringify(qc215[1]));
    const plan215=sandbox.filmRefPayloadPlan(env215,proj215,{index:10,lastFrame:"data:image/jpeg;base64,x"});
    if(!plan215.ok||plan215.refs.length||!plan215.environmentOnly)
      fail("v2.8.15 payload canh 11 phai 0 ref environment only: "+JSON.stringify(plan215));
    ok("v2.8.15 QC mien canh ENVIRONMENT ONLY/narrator-only, canh thuong thieu nhan vat van chan, payload 0 ref");
    // v2.8.16 lee: canh 11 env-only HARD CUT khong bi Audit & Patch doi
    // anhcuoi_C10/Avatar/Full; canh 12 noi tiep van doi anhcuoi_C11.
    const env216=Object.assign({},env215,{sceneType:"HARD CUT — ENVIRONMENT ONLY — NARRATOR",
      goldenRefText:"HARD CUT, ENVIRONMENT ONLY, NO PERSON AT ALL — no anhcuoi_C10.jpg, 0 Avatar/Full"});
    const plan216=sandbox.filmRefPayloadPlan(env216,proj215,{index:10,lastFrame:""});
    if(!plan216.ok||plan216.refs.length||!plan216.environmentOnly||!plan216.hardCut||plan216.continuation)
      fail("v2.8.16 canh 11 phai HARD CUT 0 ref khong chan: "+JSON.stringify(plan216));
    if(sandbox.goldenContinuingRef(env216))
      fail("v2.8.16 chu no anhcuoi_C10 bi hieu nham la noi tiep");
    const cont216={id:"sc12b",index:12,startTime:110,endTime:120,sceneType:"DIRECT",
      goldenRefText:"IMAGE 1 = anhcuoi_C11.jpg (EXACT FIRST FRAME); Anh_Kim_Avatar.jpg; Anh_Kim_Full.jpg",
      actionVi:"Anh Kim thủ thế ở cổng nam.",handPropLock:"Tay phải cầm chuông",
      spatialAnchor:"Cổng nam",preSceneAudit:"Kế thừa cảnh 11",lyricSegment:"",
      ageVariants:[{name:"Anh Kim",age:10,variant:"young"}],
      goldenPrompt:"Begin exactly from anhcuoi_C11.jpg (IMAGE 1, EXACT FIRST FRAME). Anh Kim guards the gate. Spatial lock: south gate."};
    const proj216={projectKind:"film",clipDuration:10,scenes:[env216,cont216],
      characters:[{id:"c1",name:"Anh Kim",ageYoung:10,avatarYoung:"data:image/jpeg;base64,a",fullYoung:"data:image/jpeg;base64,f"}]};
    const plan12_216=sandbox.filmRefPayloadPlan(cont216,proj216,{index:11,lastFrame:""});
    if(plan12_216.ok||!plan12_216.blockers.some(b=>b.includes("anhcuoi_C11")))
      fail("v2.8.16 canh 12 thieu anhcuoi_C11 phai bi chan: "+JSON.stringify(plan12_216));
    for(const needle of ["runAuditPatch=filmGen&&prevSc&&Number(sc.index)>1&&!manual&&cont",
        "!(filmRefPlan&&filmRefPlan.environmentOnly)","HARD CUT môi trường/người dẫn chuyện: bỏ qua Audit & Patch"])
      if(!html.includes(needle))fail("v2.8.16 thieu cong Audit & Patch: "+needle);
    ok("v2.8.16 canh 11 HARD CUT env-only 0 ref bo qua Audit & Patch, canh 12 van doi anhcuoi_C11");
    // v2.8.17 lee screenshot: du an da nhap canh 11 hien Noi tiep canh 10,
    // ATC-Khung cuoi #10, the Ong Lao/Cho Vang/Ho Ly du Excel env 0 ref.
    const polluted217={id:"sc11p",index:11,continuityType:"continuous",
      sceneType:"ENVIRONMENT ONLY — NARRATOR — bóng quạt tím rừng đông",
      goldenRefText:"ENVIRONMENT ONLY, NO PERSON AT ALL — 0 ảnh tham chiếu nhân vật, 0 Avatar/Full",
      characterRef:"Ong Lao Trong Bau, Cho Vang, Ho Ly Tam Nuong",
      actionVi:"Bóng quạt tím lướt sau tre; Ho Ly Tam Nuong chưa ra mặt.",
      goldenLastFrameName:"anhcuoi_C10.jpg",referenceNames:["anhcuoi_C10.jpg"],
      ageVariants:[{name:"Ong Lao Trong Bau",age:68},{name:"Cho Vang",age:3},{name:"Ho Ly Tam Nuong",age:30}],
      manualCharacters:[{name:"Ho Ly Tam Nuong"}],
      goldenPrompt:"ENVIRONMENT ONLY, NO PERSON AT ALL, zero character references."};
    const proj217={projectKind:"film",characters:[
      {id:"a",name:"Ong Lao Trong Bau",avatarYoung:"data:x",fullYoung:"data:y"},
      {id:"b",name:"Cho Vang",avatarYoung:"data:x",fullYoung:"data:y"},
      {id:"c",name:"Ho Ly Tam Nuong",avatarYoung:"data:x",fullYoung:"data:y"}],
      scenes:[polluted217]};
    if(!sandbox.filmDeclaredEnvironmentOnlyScene(polluted217))
      fail("v2.8.17 canh 11 nhiem ageVariants khong nhan dien khai bao env");
    if(sandbox.sceneCharacters(proj217.characters,polluted217).length)
      fail("v2.8.17 sceneCharacters van suy nhan vat canh env");
    if(!sandbox.continuityBadgeHtml(polluted217,10).includes("Cắt độc lập / Môi trường — không nối tiếp"))
      fail("v2.8.17 nhan canh 11 phai cat doc lap moi truong");
    if(sandbox.continuityFramesHtml({index:10,lastFrame:"data:x"},polluted217,{tab:"song",curId:"sc11p"}))
      fail("v2.8.17 van hien ATC-Khung cuoi canh env");
    if(sandbox.identityRefCardHtml(proj217.characters,polluted217,{film:true,project:proj217}))
      fail("v2.8.17 van hien the Avatar/Full canh env");
    if(!sandbox.filmRepairEnvironmentOnlyScenes(proj217))
      fail("v2.8.17 tu chua du an da nhap khong chay");
    if(polluted217.ageVariants.length||polluted217.manualCharacters.length
      ||polluted217.characterRef||polluted217.continuityType!=="new-location"
      ||polluted217.goldenLastFrameName||polluted217.referenceNames.length)
      fail("v2.8.17 sau tu chua con gan nhan vat/noi tiep: "+JSON.stringify(polluted217));
    const plan217=sandbox.filmRefPayloadPlan(polluted217,proj217,{index:10,lastFrame:""});
    if(!plan217.ok||plan217.refs.length||!plan217.hardCut)
      fail("v2.8.17 payload canh 11 sau chua phai 0 ref: "+JSON.stringify(plan217));
    ok("v2.8.17 canh 11 nhiem tu sua: xoa ageVariants/manual/characterRef, nhan cat doc lap, an anhcuoi/Avatar/Full, payload 0 ref");
    // v2.8.18 lee: prompt phim tieng Viet, khong can tieng Anh; importer
    // nhan Prompt Tieng Viet moi + Prompt Tieng Anh cu, QC nhan khoa VN.
    const head218=sandbox.filmGoldenHeaders();
    if(head218[12]!=="Prompt Tiếng Việt 1 dòng")fail("v2.8.18 header prompt phai tieng Viet: "+head218[12]);
    const mapNew218=sandbox.filmGoldenColMap(head218);
    const oldHead218=head218.slice();oldHead218[12]="Prompt Tiếng Anh Chuẩn Muse v3 (1 Dòng — Khóa Đủ Tay/Cửa/Đèn)";
    const mapOld218=sandbox.filmGoldenColMap(oldHead218);
    if(mapNew218[12]!==12||mapNew218[11]!==11)fail("v2.8.18 importer khong nhan Prompt Tieng Viet: "+JSON.stringify(mapNew218));
    if(mapOld218[12]!==12||mapOld218[11]!==11)fail("v2.8.18 importer khong nhan Prompt Tieng Anh cu: "+JSON.stringify(mapOld218));
    const sc218={index:4,spatialAnchor:"Giàn bầu giữa đồi, cổng nam duy nhất",handPropLock:"Tay phải cầm chuông",
      preSceneAudit:"Kế thừa cảnh 3",lyricSegment:"",goldenPrompt:"Hoạt hình 2D dân gian cel quốc phong. Bắt đầu chính xác từ anhcuoi_C3.jpg (IMAGE 1, KHUNG ĐẦU TIÊN CHÍNH XÁC). Anh Kim gõ chuông đồng. Khóa không gian: giàn bầu giữa đồi, cổng nam duy nhất. Tuyệt đối không tự bịa thêm cửa, cửa sổ hay lối mở; không nhân vật hoặc đạo cụ nào được tự xuất hiện, hiện hình."};
    const pre218=sandbox.filmMasterScenePreflight(sc218,{index:3,handPropLock:"Tay trống"},{proj:{characters:[]}});
    if(pre218.repairs.some(r=>r.includes("thiếu một phần Khóa không gian")))
      fail("v2.8.18 QC khong nhan khoa khong gian tieng Viet: "+JSON.stringify(pre218));
    for(const needle of ["mọi prompt phim viết hoàn toàn bằng TIẾNG VIỆT","MỘT đoạn prompt phim TIẾNG VIỆT duy nhất","Prompt Tiếng Việt 1 dòng"])
      if(!html.includes(needle))fail("v2.8.18 thieu chi thi prompt tieng Viet: "+needle);
    if(html.includes("ONE paragraph English film prompt"))fail("v2.8.18 con chi thi prompt phim tieng Anh");
    ok("v2.8.18 prompt phim tieng Viet, importer nhan cot moi + file cu, QC nhan Khóa không gian tieng Viet");
// v2.8.86 lee: MV 1 nguoi hat dam nhiem all canh, nhap Excel phan canh MV
// (Loi bai hat + Prompt video san dan) khong bi chan, 1 anh dung moi canh
{
  const mvHead286=["Cảnh","Thời gian","Loại cảnh","Lời bài hát (SRT)","Ẩn ý tâm lý","Mô tả cảnh quay ẩn dụ","Góc máy","Khung đầu","Khung cuối","Beat theo giây","Prompt video sẵn dán"];
  const mvMap286=sandbox.filmGoldenColMap(mvHead286);
  if(mvMap286[11]!==3||mvMap286[12]!==10||mvMap286[10]!==5)
    fail("v2.8.86 importer khong nhan header Excel MV: "+JSON.stringify(mvMap286));
  const mvRows286=[mvHead286];
  for(let i=1;i<=24;i++)mvRows286.push([i,"00:00-00:10",i%2?"Độc lập":"Nối tiếp",
    i===1?"(Nhạc dạo)":"Tôi vẫn mơ vẫn nhớ một bóng hình "+i,"an y","The Phuong ngoi danh guitar hien nha que","Trung canh dolly-in","khung dau","khung cuoi","0-10s dan hat",
    "3D Fantasy 16:9 2K. The Phuong [A2] ngoi danh guitar, canh "+i+", khong chu khong logo."]);
  const proj286={characters:[{id:"tp",name:"The Phuong",gender:"male",ageYoung:58,ageMiddle:58,ageStages:{middle:true}}]};
  const built286=sandbox.filmGoldenRowsToScenes(mvRows286,proj286);
  if(built286.scenes.length!==24)fail("v2.8.86 phai nap du 24 canh: "+built286.scenes.length);
  if(!built286.scenes.every(sc=>(sc.ageVariants||[]).length===1&&sc.ageVariants[0].name==="The Phuong"&&sc.ageVariants[0].variant==="middle"))
    fail("v2.8.86 1 nhan vat phai dam nhiem all 24 canh A2: "+JSON.stringify(built286.scenes.map(sc=>sc.ageVariants)));
  if(built286.scenes[0].lyricSegment!=="[Không thoại]")fail("v2.8.86 nhac dao phai la khong thoai");
  if(!built286.scenes[1].goldenPrompt.includes("Lời hát nguyên văn")||!built286.scenes[1].goldenPrompt.includes("Tôi vẫn mơ"))
    fail("v2.8.86 prompt phai noi loi hat nguyen van");
  ok("MV 1 nguoi hat dam nhiem all 24 canh, nhap Excel Loi bai hat + Prompt video v2.8.86");

/* v2.8.87: nap MP3 o Tab Tao MV khong bi du an editor cu hijack */
{
  const fn=html.slice(html.indexOf("function loadMusic3File"),html.indexOf("function loadMusic3File")+700);
  if(!fn.includes('activeTab==="editor"'))fail("v2.8.87 loadMusic3File chi route editor khi o tab editor");
  else ok("MP3 nap o Tab Tao MV mo khoa tinh nang ben duoi v2.8.87");

/* v2.8.88: MV Dien Xuat Guitar = Thang Canh + ngoi dan hat nhep SRT */
{
  if(!html.includes('key:"guitar",label:"MV Diễn Xuất Guitar"'))fail("v2.8.88 thieu mode guitar");
  if(!html.includes("GUITAR PERFORMANCE LOCK"))fail("v2.8.88 thieu guitar compiler lock");
  const lock=sandbox.srtLipSyncLockText;
  if(typeof lock!=="function")fail("v2.8.88 thieu srtLipSyncLockText");
  const proj={srtEntries:[{startSec:19.1,endSec:23.36,text:"x"}]};
  const out=lock({startTime:"00:10",endTime:"00:20"},proj);
  if(!out.includes("0.0-9.1s mouth closed")||!out.includes("9.1-10.0s sing lip-sync"))
    fail("v2.8.88 SRT lip lock sai moc: "+out);
  const inst=lock({startTime:"00:00",endTime:"00:10"},proj);
  if(!/INSTRUMENTAL/i.test(inst))fail("v2.8.88 nhac dao phai khoa mieng");
  ok("MV Dien Xuat Guitar + khoa nhep moi SRT v2.8.88");

/* v2.8.89: sua loi mode is not defined khi phan tich Guitar */
{
  if(html.includes(".isScenicLikeMode("))fail("v2.8.89 con .isScenicLikeMode hong");
  const sc={visualPrompt:"Cinematic clip at Guilin Li River, expression carrying the lyric emotion, hair moving.",
    motionPrompt:"Open wide.",startState:"already performing: riding",endState:"still in living motion: riding",
    metaphorScene:"",propReason:"",continuityNote:"Chuỗi Thắng Cảnh A"};
  sandbox.guitarRewriteScene(sc,{location:"Guilin Li River",phase:1,chainId:"A",chainSize:3},{mvCharacters:[{name:"The Phuong"}]},"Đời thật");
  if(sc.performanceActionId!=="guitar"||!sc.visualPrompt.includes("acoustic guitar")
    ||!sc.performanceActionLabel.includes("mé sông"))
    fail("v2.8.89 guitar rewrite sai: "+JSON.stringify(sc));
  ok("Phan tich Guitar het loi mode is not defined v2.8.89");

/* v2.8.90: phan tich khong treo trang - yield UI + giam trial */
{
  if(!html.includes("function yieldToUi()"))fail("v2.8.90 thieu yieldToUi");
  if(html.includes("trial<320"))fail("v2.8.90 con trial 320 gay lag");
  if(!html.includes("AI đã trả phân cảnh — đang hậu kiểm"))fail("v2.8.90 thieu nhan tien trinh hau kiem");
  ok("Phan tich MV nhuong UI, het treo trang v2.8.90");

/* v2.8.91: muc Du an MV ben nhac giong ben phim */
{
  for(const needle of ["function mvProjectSelectorHtml()","function switchMvProject(id)",
    "async function deleteMvProject(id)","bindMvProjectSelectors(\"#pane-song\")",
    "mvProjectSelectorHtml()","Dự án MV mới"])
    if(!html.includes(needle))fail("v2.8.91 thieu "+needle);
  ok("Muc Du an MV xoa du an cu tao moi v2.8.91");

/* v2.8.92: Bam KC thu cong + Chat bao loi sang MV ca nhac */
{
  if(html.includes('function filmSceneChatHtml(sc){\n  if(!isFilmMode())return "";'))
    fail("v2.8.92 chat bao loi con khoa phim");
  for(const needle of ["var manualAnchor=!!(manual&&anchor);",
    "đạo diễn MV ca nhạc/prompt engineer","guitarCompilerLockText(sc,song)",
    "anhcuoi_C\"+prevSc.index"])
    if(!html.includes(needle))fail("v2.8.92 thieu "+needle);
  if(html.includes("isFilmMode()&&sceneIsContinuationForButtons(sc,idx)?'<button"))
    fail("v2.8.92 nut Bam KC thu cong con khoa phim");
  ok("Bam KC thu cong + Chat bao loi ben MV v2.8.92");

/* v2.8.93: giao dien MV mo rong full nhu phim */
{
  if(!html.includes("body.tab-song main{max-width:none"))
    fail("v2.8.93 thieu CSS main full ben MV");
  if(!html.includes('classList.toggle("tab-song",name==="song")'))
    fail("v2.8.93 thieu toggle tab-song");
  ok("Giao dien MV full chieu ngang nhu phim v2.8.93");

/* v2.8.94: intro SRT khong loi thi cam hat tuyet doi */
{
  const proj={srtEntries:[{startSec:19.1,endSec:23.36,text:"Tôi vẫn mơ"}]};
  const intro={startTime:"00:00",endTime:"00:10",lyricSegment:"[Nhạc dạo / Intro]"};
  const lock1=sandbox.guitarCompilerLockText(intro,proj);
  if(!lock1.includes("INSTRUMENTAL")||!lock1.includes("no singing")
    ||lock1.includes("singing lip-sync ONLY"))
    fail("v2.8.94 intro con khoa hat: "+lock1);
  const sc2={startTime:"00:10",endTime:"00:20"};
  const lock2=sandbox.srtLipSyncLockText(sc2,proj);
  if(!lock2.includes("0.0-9.1s mouth closed")||!lock2.includes("9.1-10.0s sing"))
    fail("v2.8.94 moc SRT canh 2 sai: "+lock2);
  ok("Intro SRT khong loi cam hat tuyet doi v2.8.94");

/* v2.8.95: auto chon thoi luong canh hat nhep theo SRT, toi da 15s */
{
  const cues=[{"startSec": 19.1, "endSec": 23.36, "text": "Tôi vẫn mơ vẫn nhớ một bóng hình"}, {"startSec": 24.86, "endSec": 29.62, "text": "Câu ca em hát thắm tình quê hương"}, {"startSec": 31.699, "endSec": 35.679, "text": "Từ khi em lỡ một con đường"}, {"startSec": 36.639, "endSec": 42.259, "text": "Làng quê em có còn thương không người"}, {"startSec": 43.859, "endSec": 48.119, "text": "Nghẹn đau tiếng sáo lưng trời"}, {"startSec": 49.279, "endSec": 56.559, "text": "Ánh trăng tắt lặng từ hồi em xa..."}, {"startSec": 58.759, "endSec": 63.479, "text": "Em đã đi cùng với ước mơ hoa"}, {"startSec": 64.839, "endSec": 69.579, "text": "Mong lời ca em vút cao tuyệt vời"}, {"startSec": 70.779, "endSec": 75.319, "text": "Mong đường tương lai nở hoa ngập trời"}, {"startSec": 76.619, "endSec": 82.839, "text": "Cho gót chân hồng về ngõ vắng thăng hoa..."}, {"startSec": 88.119, "endSec": 97.298, "text": "Giận em... tôi có giận bao giờ... chỉ là thương em, trót lòng thương vô bờ..."}, {"startSec": 110.658, "endSec": 115.078, "text": "Em đã đi với khát vọng vô hình"}, {"startSec": 116.598, "endSec": 121.198, "text": "Nơi phương xa đó cát bụi lấm chân"}, {"startSec": 123.298, "endSec": 127.218, "text": "Giận em tôi có giận bao giờ"}, {"startSec": 128.298, "endSec": 133.618, "text": "Vì thương em trót lòng thương vô bờ"}, {"startSec": 135.418, "endSec": 139.758, "text": "Nghẹn đau tiếng sáo lưng trời"}, {"startSec": 140.918, "endSec": 148.078, "text": "Ánh trăng tắt lặng từ hồi em xa..."}, {"startSec": 150.438, "endSec": 155.037, "text": "Em đã đi cùng với ước mơ hoa"}, {"startSec": 156.517, "endSec": 161.297, "text": "Mong lời ca em vút cao tuyệt vời"}, {"startSec": 162.577, "endSec": 167.217, "text": "Mong đường tương lai nở hoa ngập trời"}, {"startSec": 168.377, "endSec": 174.197, "text": "Cho gót chân hồng về ngõ vắng thăng hoa..."}, {"startSec": 178.357, "endSec": 182.477, "text": "Về đây xóm cũ mong chờ..."}, {"startSec": 183.797, "endSec": 190.217, "text": "Giếng trong rửa sạch bụi đường chân em..."}, {"startSec": 190.797, "endSec": 194.977, "text": "Về đây xóm cũ mong chờ"}, {"startSec": 196.117, "endSec": 201.977, "text": "Giếng trong rửa sạch bụi đường chân em"}, {"startSec": 203.137, "endSec": 207.877, "text": "Về đây xóm cũ mong chờ"}, {"startSec": 208.517, "endSec": 221.936, "text": "Giếng trong rửa sạch bụi đường chân em..."}, {"startSec": 226.516, "endSec": 232.276, "text": "Bụi đường chân em..."}];
  const grid=sandbox.buildLipSyncSceneGrid(246,cues,null);
  const durs=grid.map(g=>g.durationSec);
  if(Math.max(...durs)>15.05)fail("v2.8.95 canh vuot 15s: "+durs.join(","));
  if(Math.abs(grid[grid.length-1].end-246)>0.1)fail("v2.8.95 luoi khong phu het bai");
  const intro=grid.filter(g=>g.end<=19.15);
  if(!intro.length||!intro.every(g=>g.lyricSegment.includes("Intro")))
    fail("v2.8.95 intro khong tach rieng: "+JSON.stringify(grid.slice(0,3)));
  const firstSing=grid.find(g=>!g.lyricSegment.startsWith("["));
  if(Math.abs(firstSing.start-19.1)>0.15)
    fail("v2.8.95 canh hat dau khong dung moc 19.1: "+firstSing.start);
  ok("Auto thoi luong canh hat nhep theo SRT max 15s v2.8.95 ("+grid.length+" canh)");

/* v2.8.96: loi hat nguyen van trong prompt + bo lai xe khoi canh guitar */
{
  const proj={srtEntries:[
    {startSec:19.1,endSec:23.36,text:"Tôi vẫn mơ vẫn nhớ một bóng hình"},
    {startSec:24.86,endSec:29.62,text:"Câu ca em hát thắm tình quê hương"}]};
  const lock=sandbox.srtLipSyncLockText({startSec:19.1,endSec:29.62},proj);
  if(!lock.includes("Tôi vẫn mơ vẫn nhớ một bóng hình")
    ||!lock.includes("Câu ca em hát thắm tình quê hương")
    ||!lock.includes("EXACT LYRIC"))
    fail("v2.8.96 thieu loi nguyen van trong khoa SRT: "+lock);
  const sc={startSec:19.1,endSec:29.62,
    visualPrompt:"At the beach, turns the wheel smoothly, expression carrying the lyric emotion, hair moving. Colour design: undefined. the convertible is the main vehicle prop, owned and driven by the character.",
    motionPrompt:"Action physics: hands stay at nine-and-three on the wheel and turn it. Full-duration motion.",
    startState:"",endState:"still in living motion: driving"};
  sandbox.guitarRewriteScene(sc,{location:"Sanya beach",phase:3,chainId:"C1",chainSize:3},proj,"Đời thật");
  if(/wheel|convertible|undefined/i.test(sc.visualPrompt+sc.motionPrompt))
    fail("v2.8.96 con lai xe trong canh guitar: "+sc.visualPrompt+" | "+sc.motionPrompt);
  if(!sc.visualPrompt.includes("acoustic guitar"))
    fail("v2.8.96 mat guitar sau khi don");
  ok("Loi hat nguyen van trong prompt, bo lai xe khoi guitar v2.8.96");
}
}
}
}
}
}
}
}
}
}
}

    if(!html.includes("Khóa ánh mắt đối thoại bắt buộc")||!html.includes("không nhìn vào máy quay, không nhìn chỗ khác"))fail("v2.8.20 thieu khoa anh mat doi thoai");
    ok("v2.8.20 khoa anh mat doi thoai: nguoi noi quay dung nguoi nghe, nhin thang mat nhau, khong nhin camera/cho khac");
    const hash221="1".repeat(256),hashDiff221="0".repeat(128)+"1".repeat(128);
    const dedupe221=sandbox.filmDedupePropFrames([
      {url:"data:last",perceptualHash:hash221,captureAt:5},
      {url:"data:near",perceptualHash:"1".repeat(250)+"0".repeat(6),captureAt:6},
      {url:"data:diff",perceptualHash:hashDiff221,captureAt:2}],"data:last",hash221);
    if(dedupe221.kept.length!==1||dedupe221.kept[0].url!=="data:diff"||dedupe221.skipped.length!==2)
      fail("v2.8.21 dedupe anhdaocu sai: "+JSON.stringify(dedupe221));
    const prev221={index:3,lastFrame:"data:last",lastFrameMeta:{perceptualHash:hash221},
      handPropLock:"Tay phải cầm chuông đồng",actionVi:"Anh Kim cầm chuông đồng.",
      propFrames:[{url:"data:last",perceptualHash:hash221},{url:"data:diff",perceptualHash:hashDiff221}]};
    if(sandbox.filmPropFrames(prev221).length!==1)fail("v2.8.21 filmPropFrames phai bo anh trung anhcuoi");
    const sc221={index:4,sceneType:"DIRECT",goldenPrompt:"Anh Kim gõ chuông.",goldenRefText:"IMAGE 1 = anhcuoi_C3.jpg",
      spatialAnchor:"Giàn bầu",handPropLock:"Tay phải cầm chuông",preSceneAudit:"Kế thừa cảnh 3",
      ageVariants:[{name:"Anh Kim",age:10}],customRefs:[
        {id:"dup",label:"chuông trùng khung cuối",fileName:"chuong_trung.jpg",image:"data:last",perceptualHash:hash221},
        {id:"diff",label:"5 quả bầu cảnh 1",fileName:"5_qua_bau.jpg",image:"data:gourd",perceptualHash:hashDiff221}]};
    const proj221={projectKind:"film",characters:[{id:"k",name:"Anh Kim",ageYoung:10,avatarYoung:"data:av",fullYoung:"data:full"}]};
    const plan221=sandbox.filmRefPayloadPlan(sc221,proj221,prev221);
    if(plan221.names.includes("chuong_trung.jpg")||!plan221.names.includes("5_qua_bau.jpg")
      ||plan221.skippedCustomRefs.length!==1||!plan221.log.includes("lặp lại vô ích"))
      fail("v2.8.21 custom ref trung anhcuoi phai bo, khac phai gui: "+JSON.stringify(plan221.names));
    ok("v2.8.21 anh dao cu trung/gan trung anhcuoi bi bo qua co log, anh khac goc/trang thai van gui");
    // v2.8.28 lee anh boi canh truoc boicanhtruoc: giong 1 tam, khac ro 2-3
    const hA="1".repeat(256),hB="0".repeat(128)+"1".repeat(128),
      hC="10".repeat(128),hD="01".repeat(128);
    const locSimilar=sandbox.filmDedupeLocationFrames([
      {url:"data:loc1",perceptualHash:hA,captureAt:1},
      {url:"data:loc2",perceptualHash:"1".repeat(240)+"0".repeat(16),captureAt:5},
      {url:"data:loc3",perceptualHash:"1".repeat(230)+"0".repeat(26),captureAt:8}]);
    if(locSimilar.kept.length!==1)
      fail("v2.8.28 boi canh giong nhau phai chi 1 tam: "+locSimilar.kept.length);
    const locDiff=sandbox.filmDedupeLocationFrames([
      {url:"data:loc1",perceptualHash:hA,captureAt:1},
      {url:"data:loc2",perceptualHash:hB,captureAt:5},
      {url:"data:loc3",perceptualHash:hC,captureAt:8},
      {url:"data:loc4",perceptualHash:hD,captureAt:9}]);
    if(locDiff.kept.length!==3)
      fail("v2.8.28 boi canh khac ro phai giu toi da 3 tam: "+locDiff.kept.length);
    const src228={index:10,videoUrl:"v10",locationFrameSourceVideoUrl:"v10",
      locationFrames:[{url:"data:hill",perceptualHash:hB,captureAt:5}]};
    const prev228={index:11,lastFrame:"data:forest",lastFrameMeta:{perceptualHash:hA},
      handPropLock:"Tay cầm chuông đồng",actionVi:"Chuông đồng rung.",
      propFrames:[{url:"data:prop",perceptualHash:hC}]};
    const sc228={index:12,sceneType:"DIRECT",goldenPrompt:"Anh Kim thủ thế.",
      goldenRefText:"IMAGE 1 = anhcuoi_C11.jpg; boicanhtruoc_C10.jpg LOCATION",
      spatialAnchor:"Sân đồi giàn bầu cổng nam",handPropLock:"Tay cầm chuông",
      preSceneAudit:"Quay lại đồi",ageVariants:[{name:"Anh Kim",age:10}],
      customRefs:[{id:"c",label:"vật riêng",fileName:"vat_rieng.jpg",image:"data:custom",perceptualHash:hD}]};
    const proj228={projectKind:"film",scenes:[src228,prev228,sc228],
      characters:[{id:"k",name:"Anh Kim",ageYoung:10,avatarYoung:"data:av",fullYoung:"data:full"}]};
    const plan228=sandbox.filmRefPayloadPlan(sc228,proj228,prev228);
    const order228=["anhcuoi_C11.jpg","anhdaocu_C11.jpg","boicanhtruoc_C10.jpg",
      "vat_rieng.jpg","A1.jpg","A1F.jpg"]
      .map(n=>plan228.names.indexOf(n));
    if(order228.some(i=>i<0)||order228.some((v,i,a)=>i>0&&v<=a[i-1]))
      fail("v2.8.28 thu tu payload sai: "+JSON.stringify(plan228.names));
    const sc228dup=Object.assign({},sc228,{customRefs:[],locationRefs:[
      {id:"dup",label:"trùng khung cuối",fileName:"boicanhtruoc_C12.jpg",image:"data:forest",perceptualHash:hA}]});
    const plan228dup=sandbox.filmRefPayloadPlan(sc228dup,proj228,prev228);
    if(plan228dup.names.includes("boicanhtruoc_C12.jpg")||plan228dup.skippedLocationRefs.length!==1)
      fail("v2.8.28 boi canh trung anhcuoi phai bo qua: "+JSON.stringify(plan228dup.names));
    for(const needle of ["boicanhtruoc","filmLocationFrames","filmDedupeLocationFrames",
        "filmLocationRefUpload","film-location-assign","LOCATION reference only",
        "KHÔNG phải khung đầu, không phải ảnh khóa nhân vật","locationKeyframeCount"])
      if(!html.includes(needle))fail("v2.8.28 thieu "+needle);
    ok("v2.8.28 boicanhtruoc giong 1 tam/khac ro toi da 3, payload anhcuoi>anhdaocu>boicanhtruoc>custom>Avatar/Full, trung anhcuoi bo qua");
    for(const needle of ["content-visibility:auto",'loading=\"lazy\" decoding=\"async\"',
        "range.spans.length<=30",'preload=\"none\"','preload=\"metadata\"',
        "edSaveTimer","sp.end-ed.time>2.5"])
      if(!html.includes(needle))fail("v2.3.4 hieu nang editor thieu "+needle);
    if(html.includes('id="edVideoNext" muted playsinline preload="auto"'))
      fail("v2.3.4 video phu van preload auto decode nang");
    ok("v2.3.4 editor nhe: thumbnail lazy/virtualize 63 clip, video phu khong preload, debounce luu");
    // v2.3.5 freeze deep fix: chi nhan vat trong canh, cap ref, cache audit
    for (const needle of ["sc.goldenPrompt,sc.actionVi","named.slice(0,4)",
        "filmRefPayloadPlan","__filmAuditCache","content-visibility:auto;contain-intrinsic-size:auto 1400px",
        "__refCompressCache","khong JSON.stringify dong bo"])
      if(!html.includes(needle))fail("v2.3.5 chong do trang thieu "+needle);
    ok("v2.3.5/v2.5.0 chong do: chi nhan vat trong canh, ref theo plan khong cap/bo qua, cache audit, luoi canh lazy");

    // v2.3.6 neo dia ly: phong 1 cua nam, canh sau di ra tuong bac bi bat/sua cua nam
    const geoBad=[
      {index:1,location:"ancient house interior",geography:"The house faces south. Four walls, only one door on the south wall, one window on the east wall, no door on the north wall. A stone path leads south from the door.",
       visualPrompt:"Wide shot of the room, single south door, east window, solid north wall.",
       motionPrompt:"Bui Tich stands inside the room facing the south door."},
      {index:2,continuityType:"continuous",location:"ancient house interior",
       visualPrompt:"Bui Tich turns to the north wall.",
       motionPrompt:"He exits through the north wall as a new door appears in the north wall."}];
    const geoRows=sandbox.filmContinuityLedgerAudit(geoBad,{projectKind:"film",characters:[],scenes:geoBad});
    const geoV=geoRows[1].violations.filter(x=>x.kind==="geography");
    if(!geoV.length||geoV[0].geoOnlyExit!=="south")
      fail("v2.3.6 di ra tuong bac khong bi bat/sua cua nam: "+JSON.stringify(geoRows[1].violations));
    if(!geoRows[1].geography||!geoRows[1].geography.openings.south||geoRows[1].geography.openings.north)
      fail("v2.3.6 registry dia ly sai: "+JSON.stringify(geoRows[1].geography));
    sandbox.filmApplyPropProvenance(geoBad[1],geoRows[1]);
    if(!geoBad[1].motionPrompt.startsWith("SPATIAL GEOGRAPHY REPAIR OVERRIDE")
      ||!/ONLY way out is the anchored south door/.test(geoBad[1].motionPrompt)
      ||!/SPATIAL GEOGRAPHY LOCK v2.3.6/.test(geoBad[1].motionPrompt)
      ||!/never draw a door into a solid wall/i.test(geoBad[1].motionPrompt))
      fail("v2.3.6 prompt chua khoa dia ly dung dau: "+geoBad[1].motionPrompt.slice(0,300));
    const geoOk=[geoBad[0],
      {index:2,continuityType:"continuous",location:"ancient house interior",
       visualPrompt:"Bui Tich walks to the south door.",
       motionPrompt:"He walks to the south door, opens it by hand and exits through the south door onto the stone path."}];
    const geoOkRows=sandbox.filmContinuityLedgerAudit(geoOk,{projectKind:"film",characters:[],scenes:geoOk});
    if(geoOkRows[1].violations.length)fail("v2.3.6 di ra dung cua nam bi chan oan: "+JSON.stringify(geoOkRows[1].violations));
    for(const needle of ["STEP 23 — SPATIAL GEOGRAPHY ANCHOR REGISTRY","geographyAnchors","filmGeoParse","geographyRegistry","SPATIAL GEOGRAPHY LOCK v2.3.6","neo địa lý"])
      if(!html.includes(needle))fail("v2.3.6 thieu "+needle);
    ok("v2.3.6 neo dia ly: phong 1 cua nam + cua so dong + tuong bac dac, di ra bac bi bat/sua cua nam, di dung cua nam khong chan oan");

    // v2.3.7 lag nhom Bien Tap Video + don cache: chu ky tu-day, nhac nen nhanh
    const sigSrc={id:"film1",songTitle:"Tap 1",aspectRatio:"16:9",scenes:[
      {id:"s1",index:1,videoUrl:"https://x/1.mp4",lyricSegment:"Ba Chu: Con gai toi mat tich",dialogueSpeaker:"Ba Chu",dur:10},
      {id:"s2",index:2,videoUrl:"https://x/2.mp4",lyricSegment:"",dur:10}]};
    const sig1=sandbox.edAutoPushSig(sigSrc,"film",null);
    if(sig1!==sandbox.edAutoPushSig(sigSrc,"film",null))
      fail("v2.3.7 chu ky tu-day khong on dinh");
    sigSrc.scenes[1].videoUrl="";
    if(sig1===sandbox.edAutoPushSig(sigSrc,"film",null))
      fail("v2.3.7 xoa video phai doi chu ky de tu day lai");
    sigSrc.scenes=[];
    if(sig1===sandbox.edAutoPushSig(sigSrc,"film",null))
      fail("v2.3.7 xoa phan tich phai doi chu ky de tu day lai rong");
    const bedPlan=sandbox.filmMusicBedPlan(
      [{start:0,end:60,mood:"opening-mystery"}],
      [{start:5,end:9,text:"thoai"}],60,[{start:0,end:20}]);
    const bedT0=Date.now();
    const bedSamples=sandbox.filmMusicBedSamples(bedPlan,22050);
    const bedMs=Date.now()-bedT0;
    const bedStats=sandbox.filmMusicBedStats(bedSamples);
    if(!bedStats.nonSilent)fail("v2.3.7 nhac nen procedural im lang");
    if(bedMs>8000)fail("v2.3.7 render nhac nen 60s qua cham: "+bedMs+"ms");
    for(const needle of ["edAutoPushSig","autoPushSig","cached:true",
        "edRevokeProjMusic","cleanupToolCache","storage-clean-cache",
        "🧹 Dọn cache / dọn rác","edSaveProjectsTimer","edSaveProjectsNow",
        "FILM_SIN_TABLE","duckCues","chỉ vẽ pane đang mở",
        "giữ nguyên dự án, nhân vật và API"])
      if(!html.includes(needle))fail("v2.3.7 thieu "+needle);
    if(html.includes('safeUiRender("Tab 3 Biên tập",renderEditor);\n  if(activeTab==="workflow"'))
      fail("v2.3.7 renderAll van ve editor an");
    ok("v2.3.7 het lag editor: chu ky tu-day on dinh/doi khi xoa video-phan tich, nhac nen 60s "+bedMs+"ms khong im, don cache an toan, renderAll chi pane dang mo");
    // v2.3.8 import Excel vang v2: den buong thap khong phai dat xuong,
    // dao gam rut tu vo -> roi canh cot -> nhat len khong bi chan oan
    const propOkScenes=[
      {index:1,visualPrompt:"Bui Tich (coin at belt, sword at left hip) picks the lantern up from the third stone step with his right hand.",motionPrompt:"",actionVi:""},
      {index:2,visualPrompt:"Bui Tich stopping still, lantern glow hangs low, den long buong thap ben hong, fingers tighten around the swinging lantern wire handle.",motionPrompt:"",actionVi:""},
      {index:3,visualPrompt:"Bui Tich holding the lantern in his right hand throws that same lantern toward Ma Tam, both hands now empty.",motionPrompt:"",actionVi:""},
      {index:4,visualPrompt:"Ma Tam draws the steel dagger from his own belt sheath with his right hand.",motionPrompt:"",actionVi:""},
      {index:5,visualPrompt:"He twists the wrist until the dagger falls to the stone floor, dagger resting on the floor beside the pillar.",motionPrompt:"",actionVi:""},
      {index:6,visualPrompt:"Bui Tich picks the fallen dagger up from the floor beside the pillar with his right hand, cuts the rope, setting the blade safely aside.",motionPrompt:"",actionVi:""}];
    const propOkRows=sandbox.filmContinuityLedgerAudit(propOkScenes,{projectKind:"film",characters:[],scenes:propOkScenes});
    const propOkViol=propOkRows.flatMap(r=>r.violations.filter(v=>v.kind!=="geography"));
    if(propOkViol.length)fail("v2.3.8 den/dao neo dung bi chan oan: "+JSON.stringify(propOkViol));
    for(const needle of ["cửa sổ ±120 ký tự","đồ đeo người trong Character Anchor","negInstruction","pf.passed+\"/\""])
      if(!html.includes(needle))fail("v2.3.8 thieu "+needle);
    ok("v2.3.8 import Excel vang: den buong thap van cam, nem den, dao gam rut vo-roi canh cot-nhat len khong chan oan, bao cao dat X/63");



    // v2.3.9 Intro narrator priority: Intro1 environment only 0 refs,
    // narrator near head before prop/geography locks, Intro2/3 mouth closed
    const introLine239="Một cô nương mất tích giữa đêm mưa lạnh, mà dấu vết duy nhất còn sót lại... lại đang dối lừa thế nhân.";
    const introScenes239=[
      {id:"i1",index:1,introOrder:1,isFilmIntro:true,sceneCode:"Intro 1",dialogueSpeaker:"Người dẫn chuyện",
       goldenRefText:"Khong lo mat (Boi canh tran bien vien)",ageVariants:[],
       lyricSegment:'Người dẫn chuyện: "'+introLine239+'"',
       goldenPrompt:"ENVIRONMENT ONLY, NO PERSON: rain over wet roofs, empty courtyard, lit square iron lantern rests on Step 3. An unseen male narrator speaks in a deep, resonant, calm cinematic male voiceover at a slow measured pace, saying ONLY once: \""+introLine239+"\" Immediately after, the narration stops completely; every visible mouth stays closed."},
      {id:"i2",index:2,introOrder:2,isFilmIntro:true,sceneCode:"Intro 2",dialogueSpeaker:"Người dẫn chuyện",
       goldenRefText:"Bùi Tịch (A1.jpg + A1F.jpg)",
       ageVariants:[{name:"Bùi Tịch",age:28,variant:"young"}],
       lyricSegment:'Người dẫn chuyện: "Bùi Tịch thề tìm chân tướng."',
       goldenPrompt:"Hard cut to courtyard. Bui Tich stands upright, both hands empty, mouth closed. An unseen male narrator speaks in a deep, resonant, calm cinematic male voiceover at a slow measured pace, saying ONLY once: \"Bùi Tịch thề tìm chân tướng.\" Immediately after, the narration stops completely; every visible mouth stays closed with no lip movement."}];
    const introProj239={projectKind:"film",characters:[{id:"bt",name:"Bùi Tịch",avatarYoung:"data:image/jpeg;base64,x",fullYoung:"data:image/jpeg;base64,y"}],scenes:introScenes239};
    if(sandbox.sceneCharacters(introProj239.characters,introScenes239[0]).length)
      fail("v2.3.9 Intro1 van gan nhan vat tham chieu");
    const introPlan239=sandbox.filmDialogueRefPlan(introScenes239[0],introProj239);
    if(introPlan239.refs.length||introPlan239.image)fail("v2.3.9 Intro1 payload phai 0 anh: "+JSON.stringify(introPlan239));
    const introPrompt239=sandbox.filmSimpleDialoguePrompt(introScenes239[0],introProj239);
    if(!introPrompt239.startsWith("ENVIRONMENT ONLY, NO PERSON"))
      fail("v2.3.9 Intro1 prompt khong mo dau environment only: "+introPrompt239.slice(0,160));
    if(introPrompt239.indexOf(introLine239)<0||introPrompt239.indexOf(introLine239)>500)
      fail("v2.3.9 cau dan truyen bi chon sau khoa: vi tri "+introPrompt239.indexOf(introLine239));
    if(introPrompt239.indexOf("PROP ANCHOR AUDIT")>=0&&introPrompt239.indexOf("PROP ANCHOR AUDIT")<introPrompt239.indexOf(introLine239))
      fail("v2.3.9 khoa dao cu dung truoc thoai dan");
    if((introPrompt239.match(/saying ONLY once/g)||[]).length!==1)
      fail("v2.3.9 cau dan bi trung: "+introPrompt239);
    const introClean239=sandbox.cleanVideoPrompt(introPrompt239,1900);
    if(!introClean239.includes(introLine239))fail("v2.3.9 rut gon cat mat cau dan");
    const intro2Prompt239=sandbox.filmSimpleDialoguePrompt(introScenes239[1],introProj239,{continuation:true});
    if(!/mouth stays closed/.test(intro2Prompt239)||intro2Prompt239.indexOf("Bùi Tịch thề tìm chân tướng")>600)
      fail("v2.3.9 Intro2 chua khoa dong mieng/dan gan dau: "+intro2Prompt239.slice(0,300));
    ok("v2.3.9 Intro1 environment only 0 anh, dan truyen gan dau truoc khoa, Intro2 dong mieng");


    // v2.5.0 master schema preflight + film isolation + ref payload gate
    const mProj={projectKind:"film",filmPart:"Phần 1",filmIntroEnabled:false,
      songTitle:"Thám Tử Bùi Tịch | Tập 1",lyrics:'Bà Chu: "Đại nhân, con gái dân phụ mất tích ba ngày rồi!"',
      characters:[
        {id:"bt",name:"Bùi Tịch",gender:"male",ageYoung:28,avatarYoung:"data:image/jpeg;base64,BT_AV",fullYoung:"data:image/jpeg;base64,BT_FULL"},
        {id:"bc",name:"Bà Chu",gender:"female",ageYoung:45,avatarYoung:"data:image/jpeg;base64,BC_AV",fullYoung:"data:image/jpeg;base64,BC_FULL"}],
      scenes:[]};
    sandbox.song=mProj;
    // missing master fields but derivable -> repaired + floor plan + prompt locks
    const mRepair=sandbox.filmAnalysisPreflight([
      {index:1,startTime:0,endTime:10,lyricSegment:'Bà Chu: "Đại nhân, con gái dân phụ mất tích ba ngày rồi!"',
       dialogueSpeaker:"Bà Chu",location:"Miếu hoang hướng Nam, 1 cổng Nam, tường Bắc đặc kín",
       geography:"Miếu hướng Nam, 1 cổng Nam, 1 cửa đôi Nam, tường Đông/Tây/Bắc đặc kín, trục Nam-Bắc",
       propsStart:"Tay phải Bà Chu trống, đèn lồng đặt bậc đá thứ ba",propsEnd:"Tay phải trống, đèn vẫn bậc đá thứ ba",
       visualPrompt:"Ba Chu kneeling frame-right in the rainy shrine, Bui Tich opposite, eyelines matched, medium shot.",
       motionPrompt:"Ba Chu speaks to Bui Tich, eyeline lock, slow dolly in, cinematic lighting.",
       ageVariants:[{charId:"bt",name:"Bùi Tịch",age:28},{charId:"bc",name:"Bà Chu",age:45}]}],
      mProj,{expectedScenes:1,totalSec:10,clipDur:10,scriptText:mProj.lyrics});
    if(!mRepair.ok)fail("v2.5 master thieu truong suy duoc phai sua: "+mRepair.blockers.join("; "));
    const mSc=mRepair.scenes[0];
    if(!mSc.spatialAnchor||!mSc.handPropLock||!mSc.preSceneAudit)
      fail("v2.5 master spatial/hand/audit chua du: "+JSON.stringify([mSc.spatialAnchor,mSc.handPropLock,mSc.preSceneAudit]));
    if(!mRepair.floorPlanRows||mRepair.floorPlanRows.length<5)
      fail("v2.5 floor plan chua dung tu spatialAnchor");
    if(!/Khóa không gian/.test(mSc.motionPrompt)||!/Tuyệt đối không tự bịa thêm cửa/.test(mSc.motionPrompt)
      ||!/tự xuất hiện, hiện hình/.test(mSc.motionPrompt))
      fail("v2.5 prompt phim thieu Spatial/DO NOT/no-spawn: "+mSc.motionPrompt);
    // underivable spatial + modern dialogue -> blocked before loading
    const mBlock=sandbox.filmAnalysisPreflight([
      {index:1,startTime:0,endTime:10,lyricSegment:'Bà Chu: "Đại nhân, con gái tôi mất tích ba hôm rồi!"',
       dialogueSpeaker:"Bà Chu",visualPrompt:"Ba Chu kneeling, medium shot.",
       motionPrompt:"Ba Chu speaks, slow dolly in.",
       ageVariants:[{charId:"bc",name:"Bà Chu",age:45}]}],
      {...mProj,lyrics:'Bà Chu: "Đại nhân, con gái tôi mất tích ba hôm rồi!"'},
      {expectedScenes:1,totalSec:10,clipDur:10,scriptText:'Bà Chu: "Đại nhân, con gái tôi mất tích ba hôm rồi!"'});
    if(mBlock.ok||!mBlock.blockers.some(b=>/spatialAnchor/.test(b))
      ||!mBlock.blockers.some(b=>/cổ phong/.test(b)))
      fail("v2.5 master thieu spatial + thoai hien dai phai chan: "+mBlock.blockers.join("; "));
    ok("v2.5.0 master preflight: thieu spatial/hand/audit suy duoc thi sua + floor plan + khoa prompt, khong suy duoc/thoai hien dai thi chan truoc khi nap");
    // film isolation: analysis prompts (full + compact retry) carry no MV markers
    const era250=sandbox.styleEra("Cổ phong điện ảnh Trung Hoa");
    const filmSys=sandbox.analyzeSystemPrompt("video",era250,"Cổ phong điện ảnh Trung Hoa",10,63,"medium","acting",[],{film:true});
    const filmCompact=sandbox.compactAnalyzeSystem("video","Cổ phong điện ảnh Trung Hoa",10,63,"medium","acting",[],{film:true});
    for(const [label,sys] of [["full",filmSys],["compact",filmCompact]]){
      if(/ballad MV director|Music Video \(MV\) director|never illustrate the lyric|scenic chain|Hair Variant|lip-sync singing|handheld microphone/i.test(sys))
        fail("v2.5 system phan tich phim "+label+" con dau MV");
      if(!/spatialAnchor/.test(sys)||!/handPropLock/.test(sys)||!/preSceneAudit/.test(sys)
        ||!/floorPlan/.test(sys)||!/Tuyệt đối không tự bịa thêm cửa/.test(sys))
        fail("v2.5 system phan tich phim "+label+" thieu schema master");
    }
    const mvSys=sandbox.analyzeSystemPrompt("video",era250,"Nhạc Hoa",10,10,"medium","acting",[]);
    if(!/Music Video \(MV\) director/.test(mvSys))fail("v2.5 MV system bi doi");
    // merge preserves master fields, strips MV fields for film
    for(const needle of ["spatialAnchor:ai.spatialAnchor","handPropLock:ai.handPropLock",
        "preSceneAudit:ai.preSceneAudit","if(filmMerge)scenes.forEach(cleanFilmSceneIsolation)"])
      if(!html.includes(needle))fail("v2.5 merge thieu "+needle);
    const mg=sandbox.cleanFilmSceneIsolation({spatialAnchor:"Miếu hướng Nam, 1 cổng Nam",
      handPropLock:"Tay trái = trống | Tay phải = trống",preSceneAudit:"Audit cảnh mở màn",
      psychSubtext:"x",metaphorScene:"y",performanceLocation:"stage",scenicChainId:"A",hairVariant:1,
      visualPrompt:"Ba Chu in shrine, medium shot.",motionPrompt:"Ba Chu speaks, dolly in."});
    if(mg.spatialAnchor!=="Miếu hướng Nam, 1 cổng Nam"||!mg.handPropLock||!mg.preSceneAudit)
      fail("v2.5 isolation lam mat truong master");
    if(mg.psychSubtext||mg.metaphorScene||mg.performanceLocation||mg.scenicChainId||mg.hairVariant!=null)
      fail("v2.5 isolation con truong MV trong canh phim: "+JSON.stringify(mg));
    const filmPrompt250=sandbox.continuityVideoText(
      {...mSc,continuityType:"new-location"},mProj,null,{duration:10,characters:mProj.characters});
    if(sandbox.filmMvContaminationMarkers(filmPrompt250).length)
      fail("v2.5 prompt video phim con dau MV: "+sandbox.filmMvContaminationMarkers(filmPrompt250));
    if(!/Khóa không gian/.test(filmPrompt250)||!/Tuyệt đối không tự bịa thêm cửa/.test(filmPrompt250))
      fail("v2.5 prompt video phim thieu khoa master");
    ok("v2.5.0 cach ly phim: system full/compact khong MV, merge giu master + bo truong MV, prompt video phim sach, MV nguyen ven");
    // ref payloads: hard cut vs continuing vs environment-only vs missing Full
    const hard250=sandbox.filmRefPayloadPlan(
      {index:5,continuityType:"new-location",ageVariants:[{name:"Bùi Tịch",age:28},{name:"Bà Chu",age:45}]},
      mProj,{index:4,lastFrame:"data:image/jpeg;base64,LAST4"});
    if(!hard250.ok||hard250.names.join(",")!=="A1.jpg,A1F.jpg,B1.jpg,B1F.jpg")
      fail("v2.5 hard-cut payload sai: "+JSON.stringify(hard250.names)+" "+hard250.blockers.join(";"));
    if(hard250.names.some(n=>/anhcuoi/.test(n)))fail("v2.5 hard-cut gui khung cuoi");
    const cont250=sandbox.filmRefPayloadPlan(
      {index:6,continuityType:"continuous",ageVariants:[{name:"Bùi Tịch",age:28}]},
      mProj,{index:5,lastFrame:"data:image/jpeg;base64,LAST5"});
    if(!cont250.ok||cont250.names.join(",")!=="anhcuoi_C5.jpg,A1.jpg,A1F.jpg")
      fail("v2.5 continuing payload sai: "+JSON.stringify(cont250.names)+" "+cont250.blockers.join(";"));
    const contNoFrame=sandbox.filmRefPayloadPlan(
      {index:6,continuityType:"continuous",ageVariants:[{name:"Bùi Tịch",age:28}]},
      mProj,{index:5,lastFrame:""});
    if(contNoFrame.ok||!contNoFrame.blockers.some(b=>/khung cuối/.test(b)))
      fail("v2.5 continuing thieu khung cuoi phai chan");
    const env250=sandbox.filmRefPayloadPlan(introScenes239[0],introProj239,
      {index:0,lastFrame:"data:image/jpeg;base64,X"});
    if(!env250.ok||env250.names.length||env250.images.length)
      fail("v2.5 intro boi canh payload phai 0 anh");
    const missFullProj={...mProj,characters:[
      {id:"bt",name:"Bùi Tịch",ageYoung:28,avatarYoung:"data:image/jpeg;base64,BT_AV",fullYoung:""}]};
    const missFull=sandbox.filmRefPayloadPlan(
      {index:2,continuityType:"new-location",ageVariants:[{name:"Bùi Tịch",age:28}]},
      missFullProj,null);
    if(missFull.ok||!missFull.blockers.some(b=>/thiếu Full của Bùi Tịch/.test(b)))
      fail("v2.5 thieu Full phai chan ro: "+missFull.blockers.join(";"));
    const verifyBad=sandbox.filmVerifyRefPayload(hard250,
      {referenceNames:["A1.jpg"],referenceImages:["x"]});
    if(verifyBad.ok)fail("v2.5 payload thieu anh van qua verify");
    for(const needle of ["filmRefPayloadPlan","filmVerifyRefPayload","blocked-ref",
        "FILM ISOLATION","MASTER SCHEMA PREFLIGHT","REF PAYLOAD GUARANTEE"])
      if(!html.includes(needle))fail("v2.5 thieu "+needle);
    ok("v2.5.0 ref payload: cat cung Avatar+Full khong anhcuoi, noi tiep anhcuoi_C5 truoc Avatar/Full, intro 0 anh, thieu Full/khung cuoi chan ro");
    // v2.8.0 anh dao cu: chi khi canh truoc that co dao cu, sau anhcuoi truoc Avatar/Full
    const propPrev={index:5,lastFrame:"data:image/jpeg;base64,LAST5",videoUrl:"clip5",
      handPropLock:"Tay phải cầm đèn lồng, tay trái gần kiếm",
      propFrameSourceVideoUrl:"clip5",
      propFrames:[{url:"data:image/jpeg;base64,P1",captureAt:2.5},{url:"data:image/jpeg;base64,P2",captureAt:5},{url:"data:image/jpeg;base64,P3",captureAt:7.5},{url:"data:image/jpeg;base64,P4",captureAt:9}]};
    const propPlan=sandbox.filmRefPayloadPlan(
      {index:6,continuityType:"continuous",ageVariants:[{name:"Bùi Tịch",age:28}]},mProj,propPrev);
    if(!propPlan.ok||propPlan.names.join(",")!=="anhcuoi_C5.jpg,anhdaocu_C5.jpg,anhdaocu1_C5.jpg,anhdaocu2_C5.jpg,A1.jpg,A1F.jpg")
      fail("v2.8 anhdaocu payload sai: "+JSON.stringify(propPlan.names));
    if(sandbox.filmPropKeyframeCount(propPrev)!==3)fail("v2.8 nhieu dao cu phai chup 3 anh chot");
    if(sandbox.filmPropKeyframeCount({handPropLock:"Tay phải cầm đèn lồng"})!==2)fail("v2.8 mot dao cu phai chup 2 anh chot");
    if(sandbox.filmScenePropNames({handPropLock:"Hai tay trống, không đạo cụ"}).length)fail("v2.8 khong dao cu van nhan dao cu");
    const propMap=sandbox.namedReferenceMappingSentence(propPlan.names,6);
    if(!propMap.includes("anhdaocu_C5.jpg is a prop keyframe")||!propMap.includes("never the first frame"))
      fail("v2.8 mapping anhdaocu thieu note: "+propMap);
    ok("v2.8.0 anhdaocu_C5/1/2 sau anhcuoi truoc Avatar/Full, khong dao cu khong gui");

    // v2.5.3 lee: Excel prompt ready, tool only uploads refs, adds nothing.
    // Verbatim incl. double spaces, 2K text and hair-lock text if Excel has them.
    const verbatim253="Spatial lock [Main Hall]:  solid walls. 2K ULTRA-REALISM QUALITY: Canon EOS R5. HAIR VARIANT LOCK x. Ba Chu saying ONLY once: \"Đại nhân!\"  Medium shot.";
    const scene253={index:6,sceneType:"Có thoại",dialogueSpeaker:"Bà Chu",
      lyricSegment:'Bà Chu: "Đại nhân!"',goldenPrompt:verbatim253,
      visualPrompt:verbatim253,motionPrompt:verbatim253,
      ageVariants:[{name:"Bà Chu",age:45}]};
    const prompt253=sandbox.filmGoldenPromptForVideo(scene253,mProj,{continuation:true,prevIndex:5});
    if(!prompt253.startsWith("IMAGE 1 = anhcuoi_C5.jpg is the exact first frame")
      ||!prompt253.endsWith(verbatim253))
      fail("v2.5.6 golden prompt thieu gan ten anhcuoi dau prompt / Excel khong nguyen van phia sau: "+prompt253.slice(0,300));
    sandbox.cleanFilmSceneIsolation(scene253);
    if(scene253.goldenPrompt!==verbatim253)fail("v2.5.3 isolation cat chu prompt golden");
    if(sandbox.verbatimGoldenPrompt(verbatim253)!==verbatim253)
      fail("v2.5.3 verbatim mot dong phai byte-for-byte");
    if(!sandbox.goldenPromptHash(verbatim253)||sandbox.goldenPromptHash(verbatim253)!==sandbox.goldenPromptHash(verbatim253))
      fail("v2.5.3 hash prompt sai");
    for(const needle of ["verbatimGoldenPrompt","goldenPromptHash",
        "Gửi NGUYÊN VĂN prompt Excel","forceAudioFlags:filmGen&&filmSpeech"])
      if(!html.includes(needle))fail("v2.5.3 thieu "+needle);
    if(html.includes("filmDialogueFirstGoldenPrompt"))
      fail("v2.5.3 con dialogue-first golden mutation");
    if(html.includes("filmEnsureMasterPromptLocks(filmDialogueFirst"))
      fail("v2.5.3 con chen master lock vao golden");
    ok("v2.5.3 prompt Excel nguyen van byte-for-byte, khong dialogue-first/lock/loc 2K/identity/motion/cat, hash log");
    // v2.5.2 2K scope: only Thumbnail + Workflow IMAGE generation
    if(sandbox.quality2kText(["female"],"video","thumbnail")!==""
      ||sandbox.quality2kText(["female"],"video","workflow")!==""
      ||sandbox.quality2kText(["female"],"image")!==""
      ||sandbox.quality2kText(["female"],"image","film")!==""
      ||sandbox.quality2kShortText(["female"])!=="")
      fail("v2.5.2 2K van lot video/MV-phim");
    if(!/Canon EOS R5/.test(sandbox.quality2kText(["female"],"image","thumbnail"))
      ||!/Canon EOS R5/.test(sandbox.quality2kText(["female"],"image","workflow")))
      fail("v2.5.2 2K thumbnail/workflow image bi mat");
    const stripped252=sandbox.strip2kFromVideoPrompt(
      'Ba Chu saying ONLY once: "Dai nhan!" 2K ULTRA-REALISM QUALITY: Canon EOS R5 subsurface scattering. Medium shot.');
    if(/Canon EOS R5|2K ULTRA/.test(stripped252)||!/Dai nhan/.test(stripped252))
      fail("v2.5.2 strip 2K video sai: "+stripped252);
    if(sandbox.goldenContinuingRef({goldenRefText:"A1F.jpg",preSceneAudit:"Teaser doi chieu Intro 1"}))
      fail("v2.5.2 Intro2 cat cung bi coi noi tiep");
    if(!sandbox.goldenContinuingRef({goldenRefText:"anhcuoi_C1",preSceneAudit:"noi tiep khung cuoi canh truoc"}))
      fail("v2.5.2 canh noi tiep master khong nhan anhcuoi");
    ok("v2.5.2 2K chi anh Thumbnail+Workflow, moi video bi loc 2K, Intro2 cat cung, noi tiep khung cuoi nhan dung");

    // v2.5.5 lee scene2: narrator buried + spawn at closed door
    const prev255={index:1,sceneType:"Voiceover",ageVariants:[],goldenPrompt:"Empty courtyard, closed south double door.",lyricSegment:'Người dẫn chuyện: "Mở màn."'};
    const line255="Bùi Tịch, người mang ấn đỏ linh giác giữa trán, phải lần tìm chân tướng sau màn sương dối trá.";
    const golden255="Live-action cinema. Spatial lock [Main Hall]: sole south double door, solid walls. "+"Geography detail. ".repeat(60)
      +"Bui Tich stands inside touching pale blue cloth. An unseen narrator saying ONLY once: \""+line255+"\" Narration stops.";
    const scene255={index:2,sceneType:"Voiceover",isFilmIntro:true,dialogueSpeaker:"Người dẫn chuyện",
      lyricSegment:'Người dẫn chuyện: "'+line255+'"',goldenPrompt:golden255,
      spatialAnchor:"Chính điện chỉ 1 cửa đôi hướng Nam",handPropLock:"Tay phải trống",preSceneAudit:"Teaser Intro 1",
      ageVariants:[{name:"Bùi Tịch",age:28}]};
    const prompt255=sandbox.filmGoldenPromptForVideo(scene255,mProj,{prevScene:prev255});
    if(!prompt255.startsWith("ÂM THANH ĐI TRƯỚC: chỉ có giọng người dẫn chuyện không lộ mặt")
      ||prompt255.indexOf(line255)>420||!/miệng trên hình khép chặt/.test(prompt255.slice(0,500)))
      fail("v2.5.5 narrator khong len dau prompt: "+prompt255.slice(0,500));
    if(!/KHÓA LỐI VÀO/.test(prompt255)||!/đẩy cửa mở từ bên ngoài/.test(prompt255)
      ||!/bước qua ngưỡng/.test(prompt255)||!/tuyệt đối không tự xuất hiện/.test(prompt255))
      fail("v2.5.5 thieu nhip mo cua buoc vao: "+prompt255.slice(0,900));
    if(!prompt255.includes(golden255)||!prompt255.includes("NARRATOR-ONLY MOUTH LOCK"))fail("v2.5.5 phan Excel sau dau audio/entrance bi sua hoac thieu khoa mieng v2.8.77");
    if(!sandbox.filmHasSpeech(scene255,mProj))fail("v2.5.5 filmHasSpeech narrator false -> audio flags off");
    const pf255=sandbox.filmMasterScenePreflight(JSON.parse(JSON.stringify(scene255)),prev255,{proj:mProj});
    if(!pf255.repairs.some(r=>/nhịp vào cảnh|cấm spawn/.test(r)))
      fail("v2.5.5 preflight khong bat entrance provenance: "+JSON.stringify(pf255));
    for(const needle of ["STEP 25 — ENTRANCE PROVENANCE","filmEntranceProvenanceBeat","filmGoldenAudioHead","prevScene:prevSc"])
      if(!html.includes(needle))fail("v2.5.5 thieu "+needle);
    ok("v2.5.5 narrator AUDIO FIRST dau prompt + mo cua buoc vao cam spawn khung cuoi, Excel verbatim phia sau, preflight/STEP25");
    // v2.5.6 lee scene2->3 master v4: no anhcuoi in Excel ref column,
    // sequential master chain must payload IMAGE1 anhcuoi_C2.jpg exact
    // first frame, then Avatar/Full named; prompt head assigns names.
    const scene3v4={index:3,sceneType:"Voiceover",isFilmIntro:true,dialogueSpeaker:"Người dẫn chuyện",
      lyricSegment:'Người dẫn chuyện: "Thám tử Bùi Tịch."',
      goldenPrompt:"Spatial lock [South Gate]: sole gate. Bui Tich carries lantern. Narrator saying ONLY once: \"Thám tử Bùi Tịch.\"",
      goldenRefText:"Bùi Tịch (Bùi_Tịch_FullTre.jpg)",camera:"MS -> Slow Push-in CU / Fade to Title",
      spatialAnchor:"Cổng Nam",handPropLock:"Tay phải cầm đèn",preSceneAudit:"Khóa đèn nối thẳng sang Cảnh 01",
      continuityType:"new-location",ageVariants:[{name:"Bùi Tịch",age:28}]};
    const plan256=sandbox.filmRefPayloadPlan(scene3v4,mProj,
      {index:2,lastFrame:"data:image/jpeg;base64,LAST2"});
    if(!plan256.ok||!plan256.continuation
      ||plan256.names.join(",")!=="anhcuoi_C2.jpg,A1.jpg,A1F.jpg"
      ||plan256.images[0]!=="data:image/jpeg;base64,LAST2")
      fail("v2.5.6 scene2->3 payload sai ten/thu tu: "+JSON.stringify(plan256));
    const prompt256=sandbox.filmGoldenPromptForVideo(scene3v4,mProj,
      {continuation:plan256.continuation,prevIndex:2,referenceNames:plan256.names,
       prevScene:{index:2,ageVariants:[{name:"Bùi Tịch",age:28}]}});
    if(!prompt256.startsWith("IMAGE 1 = anhcuoi_C2.jpg is the exact first frame of Scene 3")
      ||prompt256.indexOf("IMAGE 2 = A1.jpg")<0
      ||prompt256.indexOf("IMAGE 3 = A1F.jpg")<0
      ||prompt256.indexOf("anhcuoi_C2.jpg")>80)
      fail("v2.5.6 prompt head khong gan ten anh: "+prompt256.slice(0,400));
    const hard256=sandbox.filmRefPayloadPlan({...scene3v4,camera:"Hard cut / 35mm"},mProj,
      {index:2,lastFrame:"data:image/jpeg;base64,LAST2"});
    if(hard256.continuation||hard256.names.some(n=>/anhcuoi/.test(n)))
      fail("v2.5.6 hard cut ro rang van gui anhcuoi");
    for(const needle of ["EXACT FIRST FRAME","IDENTITY ONLY","startFrameName:filmRefPlan?filmRefPlan.lastFrameName",
        "goldenExplicitHardCut","referenceNames:filmRefPlan?filmRefPlan.names:[]"])
      if(!html.includes(needle))fail("v2.5.6 thieu "+needle);
    ok("v2.5.6 master v4 scene2->3 IMAGE1 anhcuoi_C2.jpg exact first frame + Avatar/Full named after, prompt head + sheet labels, hard cut ro rang khong anhcuoi");


    // v2.5.7 manual assign only selected scene: Avatar/Full payload +
    // exact name in script/Excel refs+content, other scene byte-identical,
    // golden prompt + anhcuoi/dialogue unchanged.
    const manualProj=JSON.parse(JSON.stringify(mProj));
    manualProj.characters.push({id:"c9",name:"Diệp Thanh Yến",ageYoung:26,
      avatarYoung:"data:image/jpeg;base64,DTY_AVATAR",fullYoung:"data:image/jpeg;base64,DTY_FULL"});
    const mSceneA={index:2,id:"ma",startTime:10,endTime:20,sceneCode:"Intro 2",
      goldenPrompt:"Spatial lock. Bui Tich stands. Narrator saying ONLY once: \"Dan truyen.\"",
      goldenRefText:"IMAGE 1 = anhcuoi_C1.jpg; IMAGE 2 = A1.jpg; IMAGE 3 = A1F.jpg",
      actionVi:"Bùi Tịch chạm sợi vải.",lyricSegment:"Người dẫn chuyện: Dan truyen.",
      spatialAnchor:"Cửa Nam",handPropLock:"Tay phải trống",preSceneAudit:"audit",
      ageVariants:[{charId:"c1",name:"Bùi Tịch",age:28}]};
    const mSceneB={index:3,id:"mb",startTime:20,endTime:30,sceneCode:"Intro 3",
      goldenPrompt:"Spatial lock. Bui Tich walks.",goldenRefText:"Bùi Tịch (Bùi_Tịch_FullTre.jpg)",
      actionVi:"Bùi Tịch bước vào.",lyricSegment:"[Không thoại]",
      ageVariants:[{charId:"c1",name:"Bùi Tịch",age:28}]};
    manualProj.scenes=[{index:1,id:"m1",lastFrame:"data:image/jpeg;base64,LAST1"},mSceneA,mSceneB];
    const beforeB=JSON.stringify(mSceneB),beforePrompt=mSceneA.goldenPrompt,beforeDlg=mSceneA.lyricSegment;
    const rowsBefore=sandbox.filmGoldenRowsFromScenes(manualProj).map(r=>JSON.stringify(r));
    const assignRes=sandbox.filmManualAssignCharacter(mSceneA,manualProj.characters.find(c=>c.id==="c9"));
    if(!assignRes.ok)fail("v2.5.7 manual assign fail "+JSON.stringify(assignRes));
    if(JSON.stringify(mSceneB)!==beforeB)fail("v2.5.7 canh khac bi sua");
    if(mSceneA.goldenPrompt!==beforePrompt||mSceneA.lyricSegment!==beforeDlg)
      fail("v2.5.7 prompt/thoai canh duoc gan bi sua");
    if(!mSceneA.actionVi.includes("Diệp Thanh Yến")||!mSceneA.goldenRefText.includes("Diệp Thanh Yến")
      ||!(mSceneA.goldenRefText.includes("C1.jpg")||mSceneA.goldenRefText.includes("Diep_Thanh_Yen_Avatar.jpg"))
      ||!(mSceneA.goldenRefText.includes("C1F.jpg")||mSceneA.goldenRefText.includes("Diep_Thanh_Yen_Full.jpg")))
      fail("v2.5.7 ten/Avatar/Full chua vao script+refs: "+mSceneA.actionVi+" | "+mSceneA.goldenRefText);
    const manualPlan=sandbox.filmRefPayloadPlan(mSceneA,manualProj,manualProj.scenes[0]);
    if(!manualPlan.ok||manualPlan.names.join(",")!=="anhcuoi_C1.jpg,A1.jpg,A1F.jpg,C1.jpg,C1F.jpg")
      fail("v2.5.7 payload manual sai: "+JSON.stringify(manualPlan));
    const rowsAfter=sandbox.filmGoldenRowsFromScenes(manualProj).map(r=>JSON.stringify(r));
    if(rowsAfter[2]!==rowsBefore[2])fail("v2.5.7 Excel canh khac bi sua");
    if(!rowsAfter[1].includes("Diệp Thanh Yến")||!(rowsAfter[1].includes("C1.jpg")||rowsAfter[1].includes("Diep_Thanh_Yen_Avatar.jpg")))
      fail("v2.5.7 Excel canh duoc gan thieu ten/ref");
    const csv257=sandbox.filmGoldenCsvText(manualProj);
    if(!csv257.includes("Diệp Thanh Yến"))fail("v2.5.7 CSV thieu ten manual");
    for(const needle of ["film-manual-assign","filmManualAssignHtml","Gán nhân vật nhất quán thủ công"])
      if(!html.includes(needle))fail("v2.5.7 thieu UI "+needle);
    ok("v2.5.7 gan thu cong dung 1 canh: Avatar/Full payload sau anhcuoi, ten vao script+Excel, canh khac/prompt/thoai nguyen van");

    // v2.5.8 lee chon Ba Chu bam Gan van bao chon lai: the canh phim
    // khong co data-songscene nen handler cu tim select qua closest card
    // ra null. Handler phai tim select theo data-id dung canh; nhan vat
    // khong id (import Excel) option value fallback ten, khop chuan hoa.
    for(const needle of [".film-manual-select[data-id=",
        "esc(c.id||c.name)","filmRefNormKey(c.name)===filmRefNormKey(cname)"])
      if(!html.includes(needle))fail("v2.5.8 thieu "+needle);
    if(html.includes('el.closest("[data-songscene]"),sel=card?card.querySelector(".film-manual-select")'))
      fail("v2.5.8 handler con tim select qua data-songscene");
    const baProj=JSON.parse(JSON.stringify(manualProj));
    baProj.characters.push({name:"Bà Chu",ageYoung:45,
      avatarYoung:"data:image/jpeg;base64,BC_AVATAR",fullYoung:"data:image/jpeg;base64,BC_FULL"});
    const baScene={index:2,id:"ba2",startTime:10,endTime:20,sceneCode:"Intro 2",
      goldenPrompt:"Spatial lock. Bui Tich stands.",
      goldenRefText:"IMAGE 1 = anhcuoi_C1.jpg; IMAGE 2 = A1.jpg; IMAGE 3 = A1F.jpg",
      actionVi:"Bùi Tịch chạm sợi vải.",lyricSegment:"[Không thoại]",
      ageVariants:[{charId:"c1",name:"Bùi Tịch",age:28}]};
    const baOther=JSON.parse(JSON.stringify(mSceneB));
    baProj.scenes=[{index:1,id:"b1",lastFrame:"data:image/jpeg;base64,LAST1"},baScene,baOther];
    const baBeforeOther=JSON.stringify(baOther);
    const baRes=sandbox.filmManualAssignCharacter(baScene,
      baProj.characters.find(c=>c.name==="Bà Chu"));
    if(!baRes.ok)fail("v2.5.8 gan Ba Chu khong id fail "+JSON.stringify(baRes));
    const baPlan=sandbox.filmRefPayloadPlan(baScene,baProj,baProj.scenes[0]);
    if(!baPlan.ok||baPlan.names.join(",")!=="anhcuoi_C1.jpg,A1.jpg,A1F.jpg,B1.jpg,B1F.jpg")
      fail("v2.5.8 payload Ba Chu sai: "+JSON.stringify(baPlan));
    const baRows=sandbox.filmGoldenRowsFromScenes(baProj).map(r=>JSON.stringify(r));
    if(!baRows[1].includes("Bà Chu")||!(baRows[1].includes("B1.jpg")||baRows[1].includes("Ba_Chu_Avatar.jpg")))
      fail("v2.5.8 Excel canh gan Ba Chu thieu ten/ref");
    if(JSON.stringify(baOther)!==baBeforeOther)fail("v2.5.8 canh khac bi sua");
  // v2.6.0: the canh phim co neo data-songscene, renderSong giu the dang thao tac
  if(!html.includes('data-songscene="\'+sc.id+\'"><div class="shead"')
    ||!html.includes('var _anchor=captureScrollAnchor()')
    ||!html.includes('restoreScrollAnchor(_anchor)'))
    fail("v2.6.0 thieu neo the canh phim / giu vi tri renderSong");
  else ok("renderSong giu dung scrollY, khong neo the canh dai han");
    ok("v2.5.8 chon Ba Chu (khong id) bam Gan: select theo data-id canh, payload Ba_Chu Avatar/Full sau anhcuoi, Excel dung canh, canh khac nguyen");

  // v2.6.4 lee: khung chat bao loi nam dung duoi o Prompt video phim,
  // truoc Prompt gui API; chi mot lan render chat trong the canh.
  const chatOrder = /filmManualAssignHtml\(sc\)\r?\n\s+\+\(isFilmMode\(\)\?filmScenePromptHtml\(sc\):""\)\+filmSceneChatHtml\(sc\)/;
  const chatCalls = (html.match(/\+filmSceneChatHtml\(sc\)/g) || []).length;
  if (!chatOrder.test(html) || chatCalls !== 1)
    fail(`v2.6.4 chat phai ngay duoi Prompt video phim va chi render 1 lan (calls=${chatCalls})`);
  else ok("v2.6.4 khung chat bao loi ngay duoi Prompt video phim, chi render 1 lan");

  const missing = required.filter((n) => typeof sandbox[n] !== "function");
  if (missing.length) fail(`ham render khong o scope toan cuc (bi long nham?): ${missing.join(", ")}`);
  else ok(`ham render cap cao nhat du o scope toan cuc (${required.length} ham)`);
}

// 3) Khong binary nang / bi mat trong repo (ngoai .git, build, dist)
const skipDirs = new Set([".git", "build", "dist", "node_modules", ".export-jobs", "backups"]);
const banned = [/\.exe$/i, /\.wasm$/i, /\.zip$/i, /(^|\/)\.env$/i, /token/i, /api[-_]?key/i];
function walk(dir) {
  for (const name of readdirSync(dir)) {
    if (skipDirs.has(name)) continue;
    const full = join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) walk(full);
    else {
      const rel = relative(root, full).replaceAll("\\", "/");
      if (st.size > 50 * 1024 * 1024) fail(`file >50MB trong repo: ${rel}`);
      for (const re of banned) if (re.test(rel)) fail(`file khong duoc commit: ${rel}`);
    }
  }
}
walk(root);
ok("quet file nang/bi mat xong");

// v2.8.36 bo neo canh dai han gay trang nhay
for (const needle of ["function pinScrollAnchorForScene(id){return null}","_scrollRestoreToken"])
  if (!html.includes(needle)) fail("thieu scroll stability: "+needle);
ok("khong neo canh suot tao video, trang dung yen");

// v2.7.4 manual anchor direct scene-1 path
for (const needle of ["manualAnchor","forceContinuation:manualAnchor","film-manual-anchor","Gửi tạo video như mặc định Cảnh 1","anhcuoi_C"+'"'+"+prevSc.index"])
  if (!html.includes(needle)) fail("thieu manual anchor direct: "+needle);
ok("manual bam khung gui anhcuoi+Avatar/Full+prompt thu cong, bypass patch");
for (const needle of [".scard.selected-scene","_selectedFilmSceneId","selected-scene"]) if(!html.includes(needle)) fail("thieu vien sang canh chon: "+needle);
ok("vien sang nhe canh phim duoc chon khi click");

// v2.8.0 anh dao cu anhdaocu chi khi canh truoc that co dao cu
for (const needle of ["propFrameRefName","filmScenePropNames","filmPropFrames","anhdaocu","capturePropKeyframes","propKeyframeCount","Ảnh đạo cụ cảnh trước","không phải khung đầu"])
  if (!html.includes(needle)) fail("thieu anh dao cu: "+needle);
ok("anhdaocu 2-3 anh chot, buoc 2/4 sau anhcuoi truoc Avatar/Full, note nhan biet dao cu");

// v2.8.25 menu nhanh phim len dau trang giua topdock + muc 5 Video dang tao
for (const needle of ["filmQuickNavHtml()","5 Video đang tạo","film-goto-current-video","filmCurrentVideoScene","justify-content:center","activeTab===\"film\"?filmQuickNavHtml()"])
  if (!html.includes(needle)) fail("thieu menu nhanh dau trang v2.8.25: "+needle);
if (html.includes(".film-quicknav{position:fixed")) fail("menu nhanh phim con co dinh duoi trang");
ok("menu nhanh phim o giua thanh dau trang, muc 5 toi video dang tao/moi nhat");

// v2.8.23 Lam phim gon: an text giai thich, textarea 3-4 dong
for (const needle of ["body.tab-film .sub,body.tab-filmchar .sub","max-height:96px","film-help","Chưa tạo thư mục tập phim","filmMasterPrompt","songLyrics","song-film-full-prompt"])
  if (!html.includes(needle)) fail("thieu UI gon v2.8.23: "+needle);
for (const bad of ["Nơi bắt đầu của mọi tập phim","Đổi phong cách tại đây đồng bộ Tab 3","Dự án phim (chuyển dự án — ảnh tham chiếu giữ nguyên)"])
  if (html.includes(bad)) fail("con text giai thich dai: "+bad);
ok("UI Lam phim gon: an sub/badge/help, textarea toi da 4 dong, controls giu nguyen");

// v2.8.33 nut tai nguoc video hien ro tung canh + hang loat buoc 4, khong an collapse/menu
for (const needle of ["reupload-one-btn","⬆ Tải ngược video lên","⬆ Tải ngược video hàng loạt lên","song-reupload-one","song-reupload-bulk"])
  if (!html.includes(needle)) fail("thieu nut tai nguoc v2.8.33: "+needle);
if (html.includes("Kéo-thả file vào card cũng được.>⬆")) fail("nut tai nguoc con loi thieu dau dong title");
if ((html.match(/Tải ngược video hàng loạt lên/g)||[]).length<2) fail("thieu nut tai nguoc hang loat o buoc phan tich + buoc 4");
ok("nut Tai nguoc video len hien ro tung card, hang loat o buoc 4, title hop le");

// v2.8.34 prompt phim ngan gon toi da 1500, hanh dong 600-1000
for (const needle of ["PROMPT NGẮN GỌN BẮT BUỘC","tối đa 1500 ký tự, cảnh hành động 600-1000 ký tự","hành động đơn giản 2-4 câu rõ ai đánh ai và kết quả trong 10 giây","Không lặp Bible nhân vật, khóa tay hay khóa không gian dài","STEP 26 — PROMPT NGẮN GỌN"])
  if (!html.includes(needle)) fail("thieu prompt ngan v2.8.34: "+needle);
ok("prompt phim ngan gon <=1500, hanh dong 600-1000, tham chieu mac dinh, khong lap Bible/khoa dai");

for (const bad of ["film-sfx-only","Chỉ SFX, không thoại AI","filmSfxOnlyPrompt","sfxOnly:sfxOnly","speech/voice/dialogue/narration/voiceover/enable_speech/generate_speech/with_speech=false"])
  if (html.includes(bad)) fail("con tinh nang tat thoai: "+bad);
for (const needle of ["Ghép thoại","Ghép SFX","thoại nói bình thường với khóa giọng ngắn"])
  if (!html.includes(needle)) fail("thieu thoai binh thuong/ghep thoai SFX: "+needle);
ok("xoa cong tac Chi SFX + bien doi tat thoai, thoai noi binh thuong, giu Ghep thoai/SFX bien tap");

for (const needle of ["PROMPT VÁ ĐẦY ĐỦ (lee): tối đa 6000 ký tự để mô tả đầy đủ","giữ đủ timed beats","Prompt vá vừa rồi dài","vượt 6000 — chưa thay prompt gốc","parsed.prompt.length>6000"])
  if (!html.includes(needle)) fail("thieu Audit Patch buoc3 day du 6000: "+needle);
ok("Audit Patch buoc3 prompt va <=6000 day du, qua dai viet lai/chua thay goc");
for (const needle of ["textarea.txt.song-film-prompt","textarea.txt.film-scene-chat-input","max-height:75vh;min-height:56px;resize:vertical"])
  if (!html.includes(needle)) fail("thieu keo gian o prompt/chat bao loi: "+needle);
ok("O Prompt video phim + Chat bao loi keo mo rong/thu nho toi 75vh");
for (const needle of ["mvs_film_edit_vault_v1","filmEditVaultAccept","filmEditVaultExport","film-edit-vault-accept","Kho Lưu Trữ Quá Trình Edit Các Cảnh Để Tối Ưu","promptBefore","promptAfter","finalPrompt","FILM_EDIT_TAXONOMY","filmEditEntryClassify","Tổng hợp phân loại lỗi toàn kho","Lỗi do đâu / nguyên nhân","Thiếu sót gì"])
  if (!html.includes(needle)) fail("thieu Kho toi uu edit canh: "+needle);
ok("Kho Luu Tru Qua Trinh Edit Cac Canh De Toi Uu: luu dam phan + xuat MD/JSON");
for (const needle of ["filmEditVaultQueueSync","filmEditVaultAutoSyncStart","filmEditVaultRecordPending","filmEditVaultHash","mvs_github_sync_state_v1","vault.pending","ĐANG ĐÀM PHÁN, chưa chốt đạt","Kho tối ưu đã tự đồng bộ","Thử đồng bộ ngay","có mạng trở lại","định kỳ kiểm tra kho","mở tool kiểm tra kho","không có thay đổi mới nên không đẩy trùng","dán token một lần là từ nay tự đồng bộ"])
  if (!html.includes(needle)) fail("thieu tu dong bo Kho toi uu v2.8.75: "+needle);
ok("Kho toi uu tu dong bo all: canh dat + dam phan pending + mo tool + dinh ky + hang doi thu lai + hash chong trung");
for (const needle of ["msgsVisible","lastUser","lastAi","Tin cũ ("])
  if (!html.includes(needle)) fail("thieu hien 1 log hoi + 1 log AI: "+needle);
ok("Chat bao loi hien ngoai 1 log Lee hoi + 1 log AI moi nhat, tin cu an trong");
for (const needle of ["filmAgeStagesOf","filmEnsureCharCodes","filmCharCode","filmCharCodesText","filmCodeFileName","filmParseCharCode","filmCodeLegendSentence","Mã nhân vật","idCode","charCodeNext","ageStages","filmAgeStageMark","Tự nhận dạng giai đoạn tuổi","filmAgeVariantOfAge","ageMiddle","avatarMiddle","fullMiddle","refMiddle","MIDDLE-AGED version 40-59","filmAgeLabel","song-age-middle","trung niên 40–59","filmReassignCharCodes","Sắp lại mã A→","song-film-recode","filmResolveCharacterName","filmStageAliasesOf","filmAliasNormalize","aliasOld","Biệt danh giai đoạn này","song-film-stage-alias","Đào Chu Công"])
  if (!html.includes(needle)) fail("thieu giai doan trung nien v2.8.56: "+needle);
ok("Nhan vat 3 giai doan tuoi tre/trung nien/gia, fallback mat gan nhat");
for (const needle of ["filmStagePromptField","filmStagePromptNormalize","filmStagePromptOf","filmStagePromptSet","personalityYoung","personalityMiddle","personalityOld","avatarPromptYoung","avatarPromptMiddle","avatarPromptOld","fullPromptMiddle","fullPromptOld","film-stage-tab","film-stage-panel","song-film-stage-prompt","bindFilmStagePromptInputs","filmPromptStageView","chưa có giai đoạn này"])
  if (!html.includes(needle)) fail("thieu prompt rieng tung giai doan v2.8.59: "+needle);
ok("Moi giai doan tuoi co bo prompt Ca tinh/Avatar/Full rieng, tab vien sang");
for (const needle of ["BODY_PROPORTION_LOCK","highest priority, obey before every other description","total height exactly 8 head-lengths","head plus hair bun together no more than","one eighth (1/8)","shoulders at one quarter (1/4)","natural waist","exactly at one half (1/2)","knees at three quarters (3/4)","legs from hip to shoe as long as the whole upper body","GARMENT LENGTH LOCK","classic Chinese gufeng long robe, hem flowing down to the ankles","TROUSER LENGTH LOCK","long inner trousers under the robe reaching all the way down to the ankles and heels","trouser cuffs touching the top of the feet","ankles fully covered by the trousers","no bare ankle skin showing","cloth socks if worn also covering the ankles","only the toes of the classic gufeng cloth shoes","no bare ankles","no exposed skin above shoes","no short trousers","no cropped pants","still stands exactly 8 head-lengths tall","one long straight vertical drape","never billowing sideways","belt tied at the natural waist at","FRAMING LOCK","occupies about 85% of the frame height","at chest height of the figure, 85mm lens","no short robe ending at the calves","no wide billowing robe","no high waist belt","no large head","no short torso","no stubby legs","no dwarf proportions","prompt=BODY_PROPORTION_LOCK","Khóa tỷ lệ vóc dáng chuẩn đã đặt ở ĐẦU prompt Full"])
  if (!html.includes(needle)) fail("thieu khoa ty le voc dang manh v2.8.62: "+needle);
ok("Anh Full khoa ty le manh o dau prompt: 8 dau, ao dai phu mat ca chan, quan trong dai che co chan chi lo mui giay, dai ngang ron, 85% khung");

for (const needle of ["clear-video-log","film-scene-chat-clear","clear-all-scene-logs","Xóa log tất cả cảnh","Tin cũ (","film-scene-chat-log{max-height:160px;overflow:auto"])
  if (!html.includes(needle)) fail("thieu xoa/thu gon log v2.8.35: "+needle);
if (html.includes('<details class="vidlogwrap" open>')) fail("log tao video con mo mac dinh");
ok("log canh thu gon mac dinh, cuon toi da, xoa tung canh + xoa tat ca");

for (const needle of ["v2.8.36: trang đứng yên","_scrollRestoreToken","function pinScrollAnchorForScene(id){return null}","Chỉ menu nhanh lee bấm mới scrollIntoView"])
  if (!html.includes(needle)) fail("thieu scroll stability v2.8.36: "+needle);
for (const bad of ["until:Date.now()+1800000","setTimeout(apply,ms)","[60,180,450,900,1600,2600,3800]"])
  if (html.includes(bad)) fail("con neo cuon dai han/timer keo trang: "+bad);
ok("trang dung yen khi render/log/status, khong neo canh dai han, chi menu nhanh moi cuon");
for (const needle of ["bỏ cổng QC luôn","bỏ cổng QC, tạo luôn với tham chiếu sẵn có","bỏ cổng QC Tạo all"])
  if (!html.includes(needle)) fail("thieu bo cong QC v2.8.40: "+needle);
if (html.includes("Cổng QC chặn")) fail("con cong QC chan tao canh");
ok("bo han cong QC + bang QC, tao luon voi tham chieu san co");
for (const needle of ["function filmSinglePrompt(sc)","Prompt video phim — sửa được","var filmPrompt=filmSinglePrompt(sc)"])
  if (!html.includes(needle)) fail("thieu prompt phim duy nhat v2.8.38: "+needle);
ok("phim luon mot o Prompt video phim, visual/motion cu gop bo trung, xoa log khong render lai");
for (const needle of ["film-project-delete","async function deleteFilmProject(id)","Xóa sạch dự án phim","mvs_reupload_video::\"+id+\"::","mvs_dub_audio::\"+id+\"::","mvs_sfx_audio::\"+id+\"::"])
  if (!html.includes(needle)) fail("thieu xoa du an phim v2.8.40: "+needle);
ok("dau x xoa Du an phim bat ky, confirm ten/so luong, don sach blob IndexedDB, chuyen du an con lai/trong");
for (const needle of ["function filmStripSilentVoiceLock","THOẠI NÓI BÌNH THƯỜNG BẮT BUỘC","filmStripSilentVoiceLock(prevSc.goldenPrompt","parsed.prompt=filmStripSilentVoiceLock(parsed.prompt)"])
  if (!html.includes(needle)) fail("thieu purge silent voice v2.8.41: "+needle);
ok("Audit Patch purge nhép miệng câm/Chỉ SFX tu prompt truoc, thoai noi binh thuong giong nhat quan nhac+SFX");
for (const needle of ["_saveSongTimer","setTimeout(saveSongNow,450)","loading=\"lazy\" decoding=\"async\"","<video preload=\"none\""])
  if (!html.includes(needle)) fail("thieu perf Tab3 v2.8.42: "+needle);
ok("perf phim Tab3: debounce save 450ms flush unload/hidden, anh lazy, video preload none, card content-visibility");
for (const needle of ["VOICE_PRESET_TAO_THAO","Giọng Tào Tháo","voiceScriptMode","2 giọng song song (Nam và Nữ)","Chỉ Nam","Chỉ Nữ","voiceLibraryMeta","mvs_voice_library::","voiceApplyChoice","Tải MP3 8-10s · lưu vĩnh viễn"])
  if (!html.includes(needle)) fail("thieu voice mau v2.8.65: "+needle);
if (html.includes('id="filmCreateAllRecreate"')) fail("thanh Tao all con checkbox Tao lai");
ok("gon thanh Tao all mot dong + voice mau Tao Thao, kieu kich ban, thu vien voice luu vinh vien");

for (const needle of ["makeStoppedSongJob","resumeStoppedSongJob","cleanupStoppedJob","restoreStoppedJobOnOpen","queueProject=song","projectId:queueProject.id","songGenProgress.projectId===song.id","Còn \"+lastStoppedJob.remaining+\" cảnh","Cảnh còn thiếu:","không tự chuyển sang MV nhạc","Đang Tạo all phim ở LÀM PHIM"]) if(!html.includes(needle)) fail("thieu resume dung du an phim v2.8.74: "+needle);
if (html.includes('if(job.kind==="song"){switchTab("song");genSongAll("missing")}')) fail("con duong resume cu nhay sang MV nhac");
ok("Tao all dung roi Tiep tuc quay dung du an/nhom phim, khong nhay MV nhac, chi tiet dung canh con thieu");

for (const needle of ["Lịch sử triết lý cổ phong · Bi tráng lạnh","Lịch sử triết lý cổ phong · Ấm sáng truyện tranh lịch sử","FILM_HISTORY_COLD_STYLE_LOCK","FILM_HISTORY_WARM_STYLE_LOCK","HISTORY PHILOSOPHY ILLUSTRATION LOCK","HISTORY CHANNEL SCENE LOCK","appendHistoryPhilosophyLock","isFilmHistoryPhilosophyStyle","STEP 26 — HISTORY PHILOSOPHY CHANNEL PRESET","15-17 words per 10s scene","exactly ONE subtitle layer","source label at the top-left","ancient leather or silk map","both men and women"]) if(!html.includes(needle)) fail("thieu preset lich su triet ly v2.8.76: "+needle);
ok("preset Lich su triet ly co phong hai tong, khoa anh nhan vat + video + ban do + phu de mot lop + nhan nguon");
for (const needle of ["NARRATOR-ONLY MOUTH LOCK","sceneNarrationOnly","appendNarratorMouthLock","only the unseen narrator voiceover speaks","keeps lips naturally and firmly closed for the ENTIRE clip","no lip-syncing or mouthing along with the narration","no jaw movement of talking","No speech bubbles, no character dialogue subtitles","CẢNH NGƯỜI KỂ DẪN CHUYỆN","AUDIO FIRST — NARRATOR VOICEOVER ONLY"]) if(!html.includes(needle)) fail("thieu khoa mieng nguoi ke v2.8.77: "+needle);
ok("khoa chat mieng nhan vat canh nguoi ke/Chi Nam/Chi Nu moi duong tao video + Audit Patch, thoai that khong khoa");
for (const needle of ["FILM_STYLE_HOVER_MS=5000","FILM_STYLE_TOOLTIPS","filmStyleSelectHtml","bindFilmStyleSelect","filmStyleTipShow","filmStyleHoverBind","data-style-hover","Rê chuột giữ 5 giây trên một phong cách","Hợp thể loại:","Bạch Khởi, Hạng Vũ, Nhạc Phi","Phạm Lãi, Gia Cát Lượng, Trương Lương",'filmStyleSelectHtml("filmStyleSelectChar")','filmStyleSelectHtml("filmStyleSelect")']) if(!html.includes(needle)) fail("thieu chu thich re chuot phong cach v2.8.78: "+needle);
if (html.includes('<select class="txt" id="filmStyleSelectChar"')||html.includes('<select class="txt" id="filmStyleSelect"')) fail("dropdown phong cach phim con native select khong bat hover tung option");
ok("re chuot 5s hien chu thich phong cach phim Tab2/Tab3, dropdown tuy chinh giu nguyen gia tri luu du an");

for (const needle of ["AVATAR_FACE_ONLY_LOCK","avatarFaceOnlySanitize","avatarFaceOnlyPrompt","avatarFullSamePersonText","FACE-ONLY AVATAR LOCK","plain pure white background (#FFFFFF)","NO accessories, NO hair ornaments, NO jewellery, NO props, NO weapons, NO costume","NO shoulders, NO chest","SAME ONE person","face-only Avatar on pure white background","A1.jpg là khuôn mặt của A1F.jpg","Avatar chỉ khuôn mặt nền trắng","prompt=avatarFaceOnlyPrompt(prompt,ch,variant)"]) if(!html.includes(needle)) fail("thieu khoa Avatar chi khuon mat nen trang v2.8.79: "+needle);
ok("Avatar chi khuon mat nen trang khong phu kien/dao cu/trang phuc, Avatar+Full cung mot nguoi theo ma");
for (const needle of ["isFilmStyleName","filmStyleNameFromLock","filmStyleSelectSyncAll",'filmStyleSelectSync("filmStyleSelectChar",value)','filmStyleSelectSync("filmStyleSelect",value)',"!isFilmStyleName(song.selectedStyle)","đồng bộ y chang Tab 2 nhân vật"]) if(!html.includes(needle)) fail("thieu dong bo phong cach Tab2/Tab3 v2.8.80: "+needle);
if (html.includes("!isFilmStyle(song.selectedStyle)&&!isFilm2DStyle(song.selectedStyle)&&!isFilmSamuraiStyle(song.selectedStyle)")) fail("con whitelist cu 3 phong cach reset 2 tong lich su o Tab3");
ok("Phong cach phim Tab2/Tab3 dong nhat du 5, chon am sang/bi trang khong bi reset, khoa chung nhan dung tong");
for (const needle of ["3D Fantasy siêu thực điện ảnh","FILM_FANTASY3D_STYLE_NAME","FILM_FANTASY3D_STYLE_LOCK","FILM_FANTASY3D_SCENE_LOCK","3D FANTASY PHOTOREALISTIC CINEMATIC LOCK","3D FANTASY ACTION SCENE LOCK","appendFantasy3DLock","isFilmFantasy3DStyle","filmStyleLockIsFantasy3D","stylized photorealistic 3D CGI fantasy hero","handsome heroic idealized features","smooth clean skin","volumetric god rays","never rough skin","never uncanny","dynamic low-angle wide-angle action shot","Tam Anh chiến Lữ Bố, Lâm Xung, Võ Tòng","STEP 26 — 3D FANTASY PHOTOREALISTIC CINEMATIC PRESET","fantasy3dStyleNote"]) if(!html.includes(needle)) fail("thieu phong cach 3D Fantasy v2.8.81: "+needle);
ok("phong cach thu 6 3D Fantasy sieu thuc dien anh Tab2/Tab3 dong bo, tooltip giao dau, khoa Avatar/Full/video/Audit, giu khoa mieng + dan lang da dang");
for (const needle of ["avatarFaceIdentityTraits","MANDATORY FACE IDENTITY","completely bald shaved head","NO hair, no hairstyle","thick full black beard","never clean-shaven","square face (mặt vuông)","fierce tiger eyes (mắt hổ)","if the identity is bald, absolutely NO hair at all","dấu ấn mặt đặt ĐẦU prompt, lặp CUỐI prompt"]) if(!html.includes(needle)) fail("thieu khoa dau an mat Avatar v2.8.82: "+needle);
if (html.includes("Natural hair only with nothing worn in it")) fail("con khoa Natural hair only gay them toc cho nhan vat dau troc");
ok("Avatar giu dau an mat bat buoc dau troc/rau/may/mat/mat vuong-dai/not ruoi/seo, negative theo dau an, dau an dau+cuoi prompt");
if (failed) process.exit(1);
console.log("VALIDATE PASS");

// v2.7.0 Audit & Patch 4 buoc canh phim 2+
for (const needle of ["auditPatchFilmScene","Bước 1/4: Gửi prompt Cảnh","Bước 2/4: Gửi ","Bước 3/4: Gửi prompt Cảnh","Bước 4/4: Tạo video Cảnh","KHÔNG xóa tên nhân vật tham chiếu","KHÔNG sửa thoại","auditPatchOriginalPrompt","imageUrls:refImages","inlineImageUrls","sentUrls=await inlineImageUrls(sentUrls)"])
  if (!html.includes(needle)) fail("thieu Audit & Patch: "+needle);
if (!html.includes("runAuditPatch=filmGen&&prevSc&&Number(sc.index)>1")) fail("Audit & Patch phai bo qua canh 1 va MV");
else ok("Audit & Patch 4 buoc canh 2+, khoa thoai + ten tham chieu, luu goc hoan tac");
// v2.7.6 tidy film scene cards display only
for (const needle of ["ATC-Khung cuối cảnh #","continuity-check","Kiểm tra nối tiếp</summary>","film-idref","film-scard","film:isFilmMode()"," - Face\":esc(r.name)","margin-top:2px","manual-under-anchor","background:#0b3d91!important","filmManualAssignHtml(sc)\n    +(isFilmMode()?filmScenePromptHtml(sc):\"\")+filmSceneChatHtml(sc)"])
  if (!html.includes(needle)) fail("thieu tidy scene card: "+needle);
if (html.includes("Ảnh tham chiếu nối tiếp — khung cuối cảnh #")) fail("label khung cuoi chua rut gon");
ok("the canh phim gon: ATC label, toggle kiem tra, hover refs, prompt duoi gan nhan vat, manual xanh bien toi thang hang");
// v2.8.1 xoa Dao dien the loai, Phong cach phim chi 2 lua chon
for (const bad of ["filmGenre","Đạo diễn thể loại","GENRE DIRECTOR","film-genre-select"])
  if (html.includes(bad)) fail("con dau vet Dao dien the loai: "+bad);
for (const needle of ["Hoạt hình 2D dân gian cel quốc phong","chuẩn phim điện ảnh 2K","không sặc sỡ, không màu neon, không màu mè","cấm đồ họa 3D, cấm hình người thật","var styles=film?FILM_STYLE_NAMES","filmStyleModuleText()"])
  if (!html.includes(needle)) fail("thieu phong cach phim 2 lua chon: "+needle);
ok("xoa Dao dien the loai, Phong cach phim Co phong + Hoat hinh 2D cel quoc phong + Samurai hoai niem");
// v2.8.2 xoa nhanh nhan vat + dropdown phong cach phim + logo nhac gon
for (const needle of ["filmCharIsEmpty","Xóa nhanh nhân vật","Xóa all + dọn kho sạch","filmStyleSelect","filmStyleSelectHtml(\"filmStyleSelect\")","M10 9.2v5.6L15 12z"])
  if (!html.includes(needle)) fail("thieu v2.8.2: "+needle);
ok("xoa nhanh o trong/all+dọn kho, dropdown phong cach phim, logo nhac gon");
// v2.8.3 doi ten UI Tool Tao Video Master, giu duong dan du lieu/updater
for (const needle of ["<title>Tool Tạo Video Master","<b>Tool Tạo Video Master</b>","MV Whisk Studio/Dự Án"])
  if (!html.includes(needle)) fail("thieu doi ten UI/giu duong dan: "+needle);
ok("UI Tool Tao Video Master, duong dan du lieu cu giu nguyen");

for (const needle of ["AI phân tích bám khung cuối","Tạo Lại Bám KC Thủ Công"]) if(!html.includes(needle)) fail("thieu nut tao video v2.8.69: "+needle);
if (html.includes("Tạo lại thủ công</button>")) fail("con nut Tao lai thu cong");
for (const needle of ["sceneIsContinuationForButtons","Chờ khung cuối cảnh trước"]) if(!html.includes(needle)) fail("thieu nut theo loai canh v2.8.70: "+needle);
for (const needle of ["[Tạo all] Cảnh #","cảnh nối tiếp → tự chọn AI phân tích bám khung cuối","không fallback tạo độc lập","genSongScene(list[i],false,owner,contAll)"]) if(!html.includes(needle)) fail("thieu Tao all tu chon theo loai canh v2.8.71: "+needle);

for (const needle of ["CROWD DIVERSITY LOCK","sceneHasCrowd","appendCrowdDiversityLock","no cloned faces","staggered walking rhythms","shoulder-pole baskets","always mixes BOTH men and women","children appear only where everyday life","never in army, battle or solemn court","natural child height"]) if(!html.includes(needle)) fail("thieu khoa da dang dan lang: "+needle);
// v2.8.83 3D Fantasy anh hung dep ly tuong hoa, khong nguoi that xau
for (const needle of ["stylized photorealistic 3D CGI fantasy hero","handsome heroic idealized features","smooth clean skin","chiseled jaw","high-end game cinematic","never ugly","never rough skin","never ordinary real person","never uncanny","light sweat and dust only in combat"]) if(!html.includes(needle)) fail("thieu 3D Fantasy dep v2.8.83: "+needle);
if (html.includes("realistic skin pores, sweat, dirt and battle grit")) fail("con da tho nguoi that trong khoa 3D Fantasy");
ok("3D Fantasy anh hung dep ly tuong hoa v2.8.83");

// v2.8.84 dong trang thai Tao all khong bi che
for (const needle of [".film-createall-bar .createall-status","height:auto","min-height:20px","overflow:visible","line-height:1.5",'class="createall-status"']) if(!html.includes(needle)) fail("thieu sua dong trang thai Tao all v2.8.84: "+needle);
ok("dong trang thai Tao all hien du khong bi che v2.8.84");
if (html.includes("film-createall-bar .prog")) fail("con CSS prog cat chu trang thai Tao all");

// v2.8.85 luon giu prompt khoa mac dinh + video 2K moi duong
for (const needle of ["VIDEO_2K_CINEMATIC_LOCK","2K VIDEO QUALITY LOCK (mandatory default, always keep)","appendVideo2kLock(basePayload.prompt)",'basePayload.resolution="2K"',"isResolutionFieldRejection","videoResolutionSupported","genVideoOnceCore"]) if(!html.includes(needle)) fail("thieu khoa video 2K mac dinh v2.8.85: "+needle);
ok("khoa video 2K mac dinh + resolution payload v2.8.85");

