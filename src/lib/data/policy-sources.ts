const documentUrl = (id: number) =>
  "https://vanban.chinhphu.vn/?docid=" + id + "&pageid=27160";
const government = "https://xaydungchinhsach.chinhphu.vn/";
const files = "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/";

function source(group: string, title: string, sourceUrl: string, topics: string) {
  return { group, title, sourceUrl, topics };
}

const tax = "Thuế và giảm trừ gia cảnh";
const social = "BHXH và thai sản";
const health = "Bảo hiểm y tế";
const work = "Việc làm và tiền lương";
const safety = "An toàn lao động";
const other = "Quản lý và nhóm đặc thù";

export const sources = {
  deductionGuide: source(tax, "Mức giảm trừ từ kỳ thuế 2026", government + "nghi-quyet-110-2025-ubtvqh15-dieu-chinh-muc-giam-tru-gia-canh-cua-thue-thu-nhap-ca-nhan-119251110101313787.htm", "Nghị quyết 110/2025/UBTVQH15, giảm trừ bản thân và người phụ thuộc"),
  earlyReturn: source(social, "Đi làm trước khi hết thời gian nghỉ thai sản", "https://chinhsachonline.chinhphu.vn/che-do-doi-voi-lao-dong-nu-di-lam-khi-chua-het-thoi-gian-nghi-thai-san-94468.htm", "Đi làm sớm sau sinh, tiền lương và trợ cấp"),
  socialPdf: source(social, "Luật BHXH hợp nhất · Bản Công báo", "https://congbaocdn.chinhphu.vn/180507251028987904/2026/3/5/468972-1772691642_v1_1772691941_signed.pdf", "19/VBHN-VPQH, nghỉ ốm, dưỡng sức và thai sản"),
  continuous: source(health, "Thời gian tham gia BHYT 5 năm liên tục", government + "nhung-truong-hop-nao-duoc-tinh-huong-tham-gia-bao-hiem-y-te-5-nam-lien-tuc-119261009104417875.htm", "Thẻ gián đoạn, đi học hoặc công tác ở nước ngoài"),
  jobGuide: source(work, "Các chế độ bảo hiểm thất nghiệp", government + "quy-dinh-cac-che-do-bao-hiem-that-nghiep-11925071117472793.htm", "BHTN, tìm việc mới, học nghề"),
  training: source(work, "Nghị định 374/2025/NĐ-CP · Toàn văn PDF", files + "01/374-ndcp.signed.pdf", "BHTN, học phí, tiền ăn, tư vấn và giới thiệu việc làm"),
  salaryTax: source(tax, "Luật Thuế thu nhập cá nhân 109/2025/QH15", documentUrl(216495), "Điều 8–10, lương, biểu thuế và giảm trừ"),
  settlement: source(tax, "Quyết toán thuế tiền lương năm 2025", government + "huong-dan-quyet-toan-thue-thu-nhap-ca-nhan-doi-voi-thu-nhap-tu-tien-luong-tien-cong-119260306092819051.htm", "So sánh mức giảm trừ kỳ 2025 và 2026"),
  firstRegistration: source(tax, "Đăng ký thuế lần đầu cho người phụ thuộc", government + "huong-dan-thu-tuc-dang-ky-thue-lan-dau-doi-voi-nguoi-nop-thue-la-ca-nhan-nguoi-phu-thuoc-1192605131808049.htm", "Ủy quyền đăng ký thuế qua công ty"),
  accidentFund: source(safety, "Quỹ bảo hiểm tai nạn lao động · 05/VBHN-BNV", documentUrl(216885), "Mức đóng vào quỹ bảo hiểm TNLĐ, bệnh nghề nghiệp"),
  tax: source(tax, "Luật Thuế thu nhập cá nhân · 192/VBHN-VPQH", files + "12/192-vbhn-vpqh.signed.pdf", "Thuế TNCN, biểu thuế lũy tiến, giảm trừ gia cảnh"),
  resolution: source(tax, "Nghị quyết 110/2025/UBTVQH15", "https://datafiles.chinhphu.vn/cpp/files/vbpq/2025/11/nq110cuaubtvqh.pdf", "Mức giảm trừ từ kỳ tính thuế 2026"),
  family: source(tax, "Nghị định 253/2026/NĐ-CP", documentUrl(218684), "Đăng ký người phụ thuộc, quyết toán thuế"),
  registration: source(tax, "Hướng dẫn giảm trừ gia cảnh", government + "quy-dinh-giam-tru-gia-canh-119260703144038062.htm", "Thời hạn, con, cha mẹ và người nuôi dưỡng"),
  income: source(tax, "Thông tư 87/2026/TT-BTC", documentUrl(218772), "Ngưỡng thu nhập của người phụ thuộc"),
  threshold: source(tax, "Hướng dẫn xác định thu nhập người phụ thuộc", government + "muc-thu-nhap-cua-nguoi-phu-thuoc-ma-nguoi-nop-thue-duoc-ap-dung-giam-tru-gia-canh-119260707113118697.htm", "Bình quân tháng trong năm từ mọi nguồn"),
  social: source(social, "Luật Bảo hiểm xã hội 41/2024/QH15", government + "toan-van-luat-so-41-2024-qh15-bao-hiem-xa-hoi-119240723163650489.htm", "BHXH bắt buộc, ốm đau, thai sản, hưu trí, tử tuất"),
  consolidated: source(social, "Luật BHXH · 19/VBHN-VPQH", "https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-19-vbhn-vpqh-468972.htm", "Bản hợp nhất tháng 2/2026"),
  compulsory: source(social, "Nghị định 158/2025/NĐ-CP", government + "toan-van-nghi-dinh-158-2025-nd-cp-quy-dinh-ve-bao-hiem-xa-hoi-bat-buoc-119250629171336803.htm", "BHXH bắt buộc, lương và phụ cấp"),
  voluntary: source(social, "Nghị định 159/2025/NĐ-CP", documentUrl(214269), "BHXH tự nguyện, đóng bù để hưởng lương hưu"),
  population: source(social, "Luật Dân số 113/2025/QH15", documentUrl(216497), "Nghỉ sinh con thứ hai"),
  second: source(social, "Nghị định 168/2026/NĐ-CP", documentUrl(218155), "Thai sản con thứ hai, hỗ trợ sàng lọc"),
  delayed: source(social, "Nghị định 274/2025/NĐ-CP", documentUrl(215646), "Chậm đóng, trốn đóng BHXH và BHTN"),
  pension: source(social, "Nghị định 176/2025/NĐ-CP", documentUrl(214435), "Trợ cấp hưu trí xã hội"),
  supplement: source(social, "Nghị định 85/2026/NĐ-CP", documentUrl(217328), "Bảo hiểm hưu trí bổ sung"),
  mandatoryGuide: source(social, "Thông tư 12/2025/TT-BNV", government + "toan-van-thong-tu-12-2025-tt-bnv-quy-dinh-chi-tiet-mot-so-dieu-cua-luat-bhxh-ve-bhxh-bat-buoc-11925070415595016.htm", "Hướng dẫn BHXH bắt buộc"),
  optionalGuide: source(social, "Thông tư 11/2025/TT-BNV", documentUrl(214422), "Hướng dẫn BHXH tự nguyện"),
  collection: source(social, "Quyết định 366/QĐ-BHXH", "/docs/366-QD-BHXH-2026.pdf", "Quy trình thu, cấp sổ BHXH và thẻ BHYT"),
  health: source(health, "Luật Bảo hiểm y tế · 212/VBHN-VPQH", files + "12/212-vbhn-vpqh.signed.pdf", "BHYT, quyền lợi khi khám bệnh, cấp cứu, sinh con"),
  medical: source(health, "Nghị định 188/2025/NĐ-CP", documentUrl(214515), "Thủ tục khám chữa bệnh, thẻ BHYT, mức đóng"),
  household: source(health, "Giảm trừ mức đóng BHYT hộ gia đình", "https://chinhsachonline.chinhphu.vn/dieu-kien-giam-tru-muc-dong-khi-mua-bhyt-ho-gia-dinh-91119.htm", "Mua thẻ cho nhiều người trong hộ"),
  labour: source(work, "Bộ luật Lao động · 18/VBHN-VPQH", files + "02/18-vbhn-vpqh.pdf", "Thử việc, tăng ca, phép năm, nghỉ việc và trợ cấp"),
  jobs: source(work, "Luật Việc làm 74/2025/QH15", government + "toan-van-luat-viec-lam-119250711173403835.htm", "BHTN, trợ cấp thất nghiệp, học nghề"),
  unemployment: source(work, "Nghị định 374/2025/NĐ-CP", documentUrl(216493), "Đóng BHTN, hồ sơ và thủ tục thất nghiệp"),
  base: source(work, "Nghị định 161/2026/NĐ-CP", documentUrl(218107), "Lương cơ sở từ tháng 7/2026"),
  minimum: source(work, "Nghị định 293/2025/NĐ-CP", documentUrl(215832), "Lương tối thiểu vùng năm 2026"),
  contract: source(work, "Nghị định 337/2025/NĐ-CP", documentUrl(216284), "Hợp đồng lao động điện tử"),
  safety: source(safety, "Luật An toàn, vệ sinh lao động · 204/VBHN-VPQH", files + "12/204-vbhn-vpqh.signed.pdf", "Tai nạn lao động, bệnh nghề nghiệp, bồi thường"),
  disease: source(safety, "Danh mục bệnh nghề nghiệp · Thông tư 60/2025/TT-BYT", government + "danh-muc-35-benh-nghe-nghiep-duoc-huong-bhxh-119260106145914001.htm", "35 bệnh nghề nghiệp được hưởng BHXH"),
  medicine: source(safety, "Giấy nghỉ chăm con ốm · Thông tư 25/2025/TT-BYT", "https://chinhsachonline.chinhphu.vn/cha-me-cung-dua-con-di-kham-co-duoc-cap-2-giay-nghi-huong-bhxh-92308.htm", "Giấy tờ y tế để hưởng BHXH"),
  data: source(other, "Nghị định 164/2025/NĐ-CP", documentUrl(214282), "Giao dịch điện tử và dữ liệu BHXH"),
  funds: source(other, "Nghị định 233/2025/NĐ-CP", documentUrl(215073), "Cơ chế tài chính các quỹ bảo hiểm"),
  investment: source(other, "Nghị định 212/2025/NĐ-CP", documentUrl(214728), "Đầu tư từ quỹ BHXH, BHYT và BHTN"),
  council: source(other, "Nghị định 197/2025/NĐ-CP", documentUrl(214492), "Hội đồng quản lý BHXH"),
  protection: source(other, "Nghị định 98/2026/NĐ-CP", documentUrl(217415), "Xử phạt trong lĩnh vực bảo trợ xã hội và trẻ em"),
  military: source(other, "Nghị định 157/2025/NĐ-CP", documentUrl(214191), "Quân nhân, công an và dân quân thường trực"),
  police: source(other, "Thông tư 88/2025/TT-BCA", "https://congbao.chinhphu.vn/van-ban/thong-tu-so-88-2025-tt-bca-46337.htm", "BHXH bắt buộc trong Công an nhân dân"),
};

export type SourceKey = keyof typeof sources;

export function cite(key: SourceKey, legalArticle?: string) {
  const { title, sourceUrl } = sources[key];
  return { title, sourceUrl, legalArticle };
}
