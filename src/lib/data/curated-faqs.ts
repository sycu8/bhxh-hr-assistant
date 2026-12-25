import { referenceGuide } from "./reference-guides";

export type CuratedFaqCitation = {
  title: string;
  sourceUrl: string;
  legalArticle?: string | null;
  legalClause?: string | null;
};

export type CuratedSourceLabel =
  "OFFICIAL_LAW" | "INTERNAL_POLICY" | "REFERENCE_ARTICLE" | "HR_APPROVED";

export type CuratedFaq = {
  slug: string;
  categorySlug: string;
  question: string;
  /** Trả lời trực tiếp, tách riêng điều kiện và bước tiếp theo khi cần. */
  answer: string;
  referenceOnly?: boolean;
  citations: CuratedFaqCitation[];
  /** Từ khóa hỗ trợ khớp câu hỏi tự nhiên. */
  keywords: string[];
  sourceLabel?: CuratedSourceLabel;
  eligibility?: string;
  benefits?: string;
  requiredDocs?: string;
  deadlineNote?: string;
  steps?: string[];
  hrEscalation?: string;
  relatedSlugs?: string[];
};

import { LUATVIETNAM_BAO_HIEM_FAQS } from "@/lib/data/luatvietnam-bao-hiem-faqs";
import {
  OFFICIAL_BHYT_BHTN_FAQS,
  BHTN_CONDITIONS,
  BHTN_SOURCE,
} from "@/lib/data/official-bhyt-bhtn-faqs";

function bhxhLaw(legalArticle: string): CuratedFaqCitation {
  return {
    title: "Luật Bảo hiểm xã hội 2024",
    legalArticle,
    sourceUrl:
      "https://congbao.chinhphu.vn/tai-ve-van-ban-so-41-2024-qh15-42576-51466?format=pdf",
  };
}

/** FAQ do HR soạn tay — ưu tiên khi trùng câu hỏi với nguồn crawl. */
const HAND_CURATED_FAQS: CuratedFaq[] = [
  {
    slug: "ho-so-thai-san-sinh-con",
    categorySlug: "thai-san",
    question: "Hồ sơ hưởng thai sản khi sinh con cần giấy tờ gì?",
    answer:
      "Thông thường bạn chỉ cần chọn một trong ba giấy tờ của bé để chứng minh việc sinh con. Bạn có thể dùng bản sao giấy khai sinh, trích lục khai sinh hoặc bản sao giấy chứng sinh.\n\nMột số trường hợp cần bổ sung giấy tờ. Ví dụ, nếu bố xin nghỉ vì vợ sinh mổ hoặc sinh con dưới 32 tuần mà giấy chứng sinh chưa ghi rõ, hãy xin thêm xác nhận của cơ sở y tế.",
    keywords: [
      "hồ sơ thai sản",
      "giấy tờ",
      "chứng sinh",
      "khai sinh",
      "thủ tục",
    ],
    relatedSlugs: ["dieu-kien-thai-san-sinh-con", "muc-huong-thai-san"],
    citations: [bhxhLaw("Điều 61")],
  },
  {
    slug: "muc-huong-thai-san",
    categorySlug: "thai-san",
    question: "Mức hưởng thai sản khi sinh con được tính thế nào?",
    answer:
      "Nếu đủ điều kiện hưởng chế độ thai sản khi sinh con, mỗi tháng bạn nhận 100% mức lương bình quân dùng để đóng BHXH bắt buộc của 6 tháng gần nhất trước khi nghỉ. Ví dụ, nếu mức bình quân là 12 triệu đồng thì trợ cấp cho một tháng nghỉ trọn vẹn là 12 triệu đồng.\n\nNgoài khoản này, người đủ điều kiện còn được nhận trợ cấp một lần cho mỗi con bằng 2 lần mức tham chiếu tại tháng sinh.",
    keywords: [
      "tiền thai sản",
      "trợ cấp thai sản",
      "bao nhiêu tiền",
      "cách tính",
    ],
    relatedSlugs: ["dieu-kien-thai-san-sinh-con", "ho-so-thai-san-sinh-con"],
    citations: [bhxhLaw("Điều 58 và 59")],
  },
  {
    slug: "chong-nghi-khi-vo-sinh",
    categorySlug: "thai-san",
    question: "Vợ sinh con thì chồng được nghỉ mấy ngày?",
    answer:
      "Nếu đang đóng BHXH bắt buộc, khi vợ sinh một con, bạn thường được nghỉ 5 ngày làm việc, hoặc 7 ngày nếu vợ sinh mổ hay bé sinh dưới 32 tuần. Từ 01/07/2026, nếu vợ sinh con thứ hai và đủ điều kiện theo Luật Dân số, bạn được nghỉ 10 ngày làm việc.\n\nNếu vợ sinh đôi, thời gian nghỉ là 10 ngày làm việc, hoặc 14 ngày khi sinh mổ. Với mỗi bé từ bé thứ ba trong cùng lần sinh, bạn được nghỉ thêm 3 ngày làm việc.",
    keywords: [
      "nghỉ thai sản nam",
      "bố",
      "vợ sinh mổ",
      "sinh đôi",
      "chồng nghỉ",
    ],
    relatedSlugs: ["nghi-dinh-168-thai-san-con-hai", "ho-so-thai-san-sinh-con"],
    citations: [
      bhxhLaw("Điều 53"),
      {
        title: "Chế độ khi sinh con thứ hai",
        sourceUrl:
          "https://xaydungchinhsach.chinhphu.vn/nhung-dieu-can-biet-ve-che-do-thai-san-khi-sinh-con-thu-hai-119260704091055941.htm",
      },
    ],
  },
  {
    slug: "nghi-om-bao-nhieu-ngay",
    categorySlug: "om-dau",
    question: "Một năm được nghỉ ốm hưởng BHXH bao nhiêu ngày?",
    answer:
      "Trong điều kiện làm việc bình thường, số ngày nghỉ ốm tối đa mỗi năm phụ thuộc vào thời gian bạn đã đóng BHXH bắt buộc.\n\n• Dưới 15 năm được nghỉ 30 ngày.\n• Từ đủ 15 đến dưới 30 năm được nghỉ 40 ngày.\n• Từ đủ 30 năm trở lên được nghỉ 60 ngày.\n\nCác mốc trên tính theo ngày làm việc. Một số công việc nặng nhọc, địa bàn đặc biệt khó khăn hoặc bệnh cần chữa trị dài ngày có quy định riêng.",
    keywords: ["nghỉ bệnh", "mấy ngày", "nghỉ ốm bao lâu"],
    relatedSlugs: ["nghi-om-benh"],
    citations: [bhxhLaw("Điều 43")],
  },
  {
    slug: "dieu-kien-thai-san-sinh-con",
    categorySlug: "thai-san",
    question: "Điều kiện hưởng thai sản khi sinh con là gì?",
    answer:
      "Nếu bạn là lao động nữ sinh con, thông thường bạn cần đóng BHXH bắt buộc đủ 6 tháng trong 12 tháng liền kề trước khi sinh. Nếu đã đủ điều kiện, bạn vẫn có thể hưởng chế độ dù đã nghỉ việc trước khi sinh.\n\nNếu phải nghỉ dưỡng thai theo chỉ định và đã đóng BHXH bắt buộc từ đủ 12 tháng, mốc cần xét là 3 tháng đóng trong 12 tháng trước khi sinh. Nếu phải nghỉ để điều trị vô sinh, mốc cần xét là 6 tháng đóng trong 24 tháng trước khi sinh.",
    keywords: [
      "đóng BHXH",
      "bao lâu",
      "mấy tháng",
      "điều kiện",
      "nghỉ việc trước khi sinh",
    ],
    relatedSlugs: ["che-do-thai-san-tom-tat", "nghi-dinh-168-thai-san-con-hai"],
    citations: [
      {
        title: "Luật BHXH 2024",
        legalArticle: "Điều 50",
        sourceUrl:
          "https://congbao.chinhphu.vn/tai-ve-van-ban-so-41-2024-qh15-42576-51466?format=pdf",
      },
    ],
  },
  {
    slug: "ty-le-dong-bhxh",
    categorySlug: "bhxh",
    question: "Mức đóng BHXH của người lao động là bao nhiêu?",
    answer:
      "Nếu bạn làm việc theo hợp đồng lao động thuộc diện đóng BHXH bắt buộc, thông thường phần bạn đóng vào quỹ hưu trí và tử tuất là 8% tiền lương làm căn cứ đóng.\n\nVí dụ, nếu lương làm căn cứ đóng là 10 triệu đồng mỗi tháng, phần BHXH của bạn là 800.000 đồng. BHYT và BHTN được tính riêng.",
    keywords: ["tỷ lệ đóng", "phần trăm", "trừ lương"],
    relatedSlugs: ["muc-dong-bhxh-bhyt-bhtn", "phu-cap-khong-dong-bhxh"],
    citations: [
      {
        title: "Luật BHXH 2024",
        legalArticle: "Điều 33",
        sourceUrl:
          "https://congbao.chinhphu.vn/tai-ve-van-ban-so-41-2024-qh15-42576-51466?format=pdf",
      },
    ],
  },
  {
    slug: "thu-viec-dong-bhxh",
    categorySlug: "bhxh",
    question: "Thử việc có được đóng BHXH không?",
    answer:
      "Bạn xem lại loại hợp đồng mình đã ký nhé. Nếu chỉ ký hợp đồng thử việc riêng, bạn không thuộc diện đóng BHXH bắt buộc theo hợp đồng đó.\n\nNếu thời gian thử việc được ghi trong hợp đồng lao động, việc đóng BHXH sẽ căn cứ vào hợp đồng lao động này. Với người lao động Việt Nam, hợp đồng từ đủ 1 tháng thường thuộc diện tham gia.",
    keywords: ["thử việc", "hợp đồng thử việc", "đóng BHXH"],
    relatedSlugs: ["bat-buoc-tham-gia-bhxh", "muc-dong-bhxh-bhyt-bhtn"],
    citations: [
      {
        title: "BHXH Việt Nam – Đóng BHXH trong thời gian thử việc",
        sourceUrl:
          "https://chinhsachonline.chinhphu.vn/quy-dinh-ve-dong-bhxh-bat-buoc-trong-thoi-gian-thu-viec-93239.htm",
      },
    ],
  },
  {
    slug: "rut-bhxh-mot-lan",
    categorySlug: "bhxh",
    question: "Nghỉ việc bao lâu thì được rút BHXH một lần?",
    answer:
      "Mốc 12 tháng phụ thuộc vào thời điểm bạn bắt đầu đóng BHXH. Nếu còn thời gian đóng trước ngày 01/07/2025 và tổng thời gian đóng chưa đủ 20 năm, bạn có thể đề nghị hưởng một lần sau 12 tháng không thuộc diện đóng BHXH bắt buộc và cũng không đóng BHXH tự nguyện.\n\nNếu bắt đầu đóng từ ngày 01/07/2025, chỉ nghỉ việc đủ 12 tháng thì chưa đủ điều kiện. Luật có quy định riêng cho các trường hợp khác, chẳng hạn ra nước ngoài định cư.",
    keywords: [
      "rút sổ",
      "lãnh BHXH 1 lần",
      "BHXH một lần",
      "nhận BHXH",
      "sau 1 năm",
    ],
    citations: [
      {
        title: "Luật Bảo hiểm xã hội 2024",
        legalArticle: "Điều 70",
        sourceUrl:
          "https://congbao.chinhphu.vn/tai-ve-van-ban-so-41-2024-qh15-42576-51466?format=pdf",
      },
    ],
  },
  {
    slug: "bat-buoc-tham-gia-bhxh",
    categorySlug: "bhxh",
    question: "Tôi có bắt buộc phải tham gia BHXH, BHYT, BHTN không?",
    answer:
      "Nếu hợp đồng của bạn thuộc diện bắt buộc, bạn và công ty phải tham gia BHXH. Với người lao động Việt Nam, hợp đồng lao động từ đủ 1 tháng thường thuộc diện này.\n\nĐể biết mình có phải đóng cả BHYT và BHTN hay không, bạn hãy kiểm tra loại hợp đồng và nhóm tham gia với bộ phận nhân sự.",
    keywords: ["bắt buộc", "tham gia", "bhxh", "bhyt", "bhtn", "đóng", "mới vào làm", "đóng bảo hiểm"],
    sourceLabel: "OFFICIAL_LAW",
    eligibility:
      "Người lao động làm việc theo hợp đồng lao động thuộc phạm vi Luật Lao động (trừ các trường hợp luật quy định khác).",
    benefits:
      "Được hưởng các chế độ ốm đau, thai sản, tai nạn/LĐNN, hưu trí, tử tuất theo quy định BHXH; khám chữa bệnh BHYT; trợ cấp thất nghiệp nếu đủ điều kiện BHTN.",
    requiredDocs:
      "CMND/CCCD, hợp đồng lao động, sổ BHXH/thẻ BHYT (do HR/C&B và BHXH cấp).",
    deadlineNote:
      "Phải tham gia khi phát sinh quan hệ lao động; HR kê khai trong tháng phát sinh.",
    steps: [
      "Ký hợp đồng lao động với công ty.",
      "HR/C&B kê khai tham gia BHXH, BHYT, BHTN.",
      "Nhận sổ BHXH/thẻ BHYT và đối chiếu mức đóng trên phiếu lương.",
    ],
    hrEscalation:
      "Hỏi HR nếu bạn thuộc diện hợp đồng thử việc, cộng tác viên, lao động nước ngoài, hoặc có thỏa thuận khác trong hợp đồng.",
    relatedSlugs: ["muc-dong-bhxh-bhyt-bhtn", "nghi-khong-luong-14-ngay"],
    citations: [
      {
        title: "Luật Bảo hiểm xã hội 2024 (41/2024/QH15) — TLPL",
        sourceUrl:
          "https://thuvienphapluat.vn/van-ban/Bao-hiem/Luat-Bao-hiem-xa-hoi-2024-557190.aspx",
        legalArticle: "Điều 2",
        legalClause: null,
      },
    ],
  },
  {
    slug: "nghi-khong-luong-14-ngay",
    categorySlug: "bhxh",
    question:
      "Nghỉ không hưởng lương từ 14 ngày làm việc trở lên thì tháng đó có đóng BHXH không?",
    answer:
      "Nếu trong cùng một tháng bạn có từ 14 ngày làm việc không hưởng lương, thông thường bạn và công ty không phải đóng BHXH tháng đó. Bạn hãy đếm theo ngày làm việc trên bảng công.\n\nHai bên vẫn có thể thỏa thuận tiếp tục đóng theo mức làm căn cứ của tháng gần nhất. Nếu bạn nghỉ ốm hoặc nghỉ thai sản, hãy kiểm tra theo chế độ tương ứng.",
    keywords: ["nghỉ không lương", "14 ngày", "đóng bhxh", "tháng"],
    relatedSlugs: ["muc-dong-bhxh-bhyt-bhtn"],
    citations: [
      {
        title: "BHXH TP.HCM – Cách tính số ngày không hưởng lương",
        legalArticle: "Khoản 5 Điều 33 Luật BHXH 2024",
        sourceUrl:
          "https://chinhsachonline.chinhphu.vn/xac-dinh-dong-bhxh-can-cu-so-ngay-khong-huong-luong-trong-thang-84744.htm",
      },
    ],
  },
  {
    slug: "muc-dong-bhxh-bhyt-bhtn",
    categorySlug: "bhxh",
    question: "BHXH, BHYT, BHTN được tính trên khoản lương nào?",
    answer:
      "Bạn hãy tìm dòng “lương làm căn cứ đóng bảo hiểm” trên phiếu lương. Số tiền này có thể khác với lương thực nhận.\n\nVới lương do doanh nghiệp quyết định, căn cứ đóng BHXH gồm lương theo công việc hoặc chức danh, phụ cấp lương và các khoản bổ sung đã thỏa thuận trả đều đặn, ổn định mỗi kỳ. Bạn có thể nhờ nhân sự tách riêng từng khoản và mức trần áp dụng cho mỗi loại bảo hiểm.",
    keywords: ["mức đóng", "lương", "căn cứ", "tỷ lệ", "phụ cấp"],
    relatedSlugs: ["phu-cap-khong-dong-bhxh", "luong-co-so-2-53-2026"],
    citations: [
      {
        title: "Cách xác định tiền lương đóng BHXH",
        legalArticle: "Điều 31 Luật BHXH 2024",
        sourceUrl:
          "https://xaydungchinhsach.chinhphu.vn/quy-dinh-can-cu-ty-le-dong-bhxh-119240726084122076.htm",
      },
      {
        title: "Tỷ lệ đóng BHXH 2026 theo đối tượng — TLPL",
        sourceUrl:
          "https://thuvienphapluat.vn/phap-luat-doanh-nghiep/bai-viet/ty-le-dong-bhxh-2026-cua-tat-ca-cac-doi-tuong-chi-tiet-18586.html",
      },
    ],
  },
  {
    slug: "the-bhyt-dung-de-lam-gi",
    categorySlug: "bhyt",
    question: "Thẻ BHYT dùng để làm gì và khi đi khám cần lưu ý gì?",
    answer:
      "Khi bạn đi khám, bệnh viện dùng thông tin thẻ BHYT để xác định phần chi phí quỹ bảo hiểm chi trả.\n\nBạn hãy kiểm tra hạn thẻ, nơi đăng ký ban đầu và chuẩn bị giấy tờ xác thực. Nếu được chuyển viện, nhớ mang theo giấy chuyển của cơ sở khám bệnh.",
    keywords: ["thẻ bhyt", "khám", "tuyến", "đăng ký"],
    citations: [
      {
        title: "Lĩnh vực Bảo hiểm Y tế — BHXH Việt Nam",
        sourceUrl:
          "https://baohiemxahoi.gov.vn/tintuc/Pages/linh-vuc-bao-hiem-y-te.aspx?CateID=169&ItemID=25518",
      },
    ],
  },
  {
    slug: "dieu-kien-tro-cap-that-nghiep",
    categorySlug: "bhtn",
    question: "Điều kiện hưởng trợ cấp thất nghiệp (BHTN) là gì?",
    answer: BHTN_CONDITIONS,
    keywords: [
      "hưởng",
      "nhận",
      "nghỉ việc hưởng bhtn",
      "hạn nộp",
      "bhtn",
      "thất nghiệp",
      "trợ cấp",
      "điều kiện",
      "nghỉ việc",
    ],
    relatedSlugs: ["official-bhtn-ho-so", "official-bhtn-muc-tro-cap"],
    citations: [BHTN_SOURCE],
  },
  {
    slug: "quy-trinh-thu-bhxh-595",
    categorySlug: "bhxh",
    question: "Khi làm thủ tục bảo hiểm, tôi cần xem gì ở Quyết định 595/QĐ-BHXH?",
    answer:
      "Nếu bạn thấy số 595 trên một hướng dẫn cũ, đó là quyết định về thủ tục thu bảo hiểm, quản lý sổ BHXH và thẻ BHYT.\n\nKhi cần điều chỉnh thông tin hoặc chốt sổ, bạn nên kiểm tra quy trình đang áp dụng tại thời điểm nộp.",
    keywords: ["595", "quy trình", "thu", "sổ", "thẻ"],
    citations: [
      {
        title: "Quyết định 595/QĐ-BHXH — Quy trình thu BHXH, BHYT, BHTN",
        sourceUrl:
          "https://tthc.hue.gov.vn/Content/Vanban/chitiet?iVanBan=3536",
      },
    ],
  },
  {
    slug: "che-do-thai-san-tom-tat",
    categorySlug: "thai-san",
    question: "Nghỉ thai sản được hưởng chế độ như thế nào?",
    answer:
      "Khi sinh một con, mẹ thường được nghỉ thai sản 6 tháng. Từ 01/07/2026, nếu sinh con thứ hai và đủ điều kiện, mẹ được nghỉ 7 tháng, còn bố được nghỉ 10 ngày làm việc.\n\nĐể biết mình có được nhận trợ cấp BHXH hay không, bạn cần kiểm tra thời gian đã đóng bảo hiểm. Nếu làm tại FPT Telecom, bạn có thể xem riêng phần hỗ trợ của công ty.",
    keywords: [
      "bao lâu",
      "mấy tháng",
      "quyền lợi",
      "thai sản",
      "nghỉ sinh",
      "trợ cấp",
      "sinh con",
      "7 tháng",
    ],
    relatedSlugs: [
      "dieu-kien-thai-san-sinh-con",
      "nghi-dinh-168-thai-san-con-hai",
      "muc-huong-thai-san",
      "ho-so-thai-san-sinh-con",
      "ftel-ho-tro-thai-san-level-2025",
    ],
    citations: [
      {
        title: "BHXH Việt Nam – Chế độ khi sinh con thứ hai",
        sourceUrl:
          "https://xaydungchinhsach.chinhphu.vn/nhung-dieu-can-biet-ve-che-do-thai-san-khi-sinh-con-thu-hai-119260704091055941.htm",
        legalArticle:
          "Điều 14 Luật Dân số 2025 và Điều 2 Nghị định 168/2026/NĐ-CP",
      },
      {
        title: "Luật BHXH 2024",
        sourceUrl:
          "https://congbao.chinhphu.vn/tai-ve-van-ban-so-41-2024-qh15-42576-51466?format=pdf",
        legalArticle: "Điều 50 và 53",
      },
      {
        title: "Công cụ thai sản FPT Telecom",
        sourceUrl: "/calculators/che-do-thai-san",
      },
    ],
  },
  {
    slug: "ftel-ho-tro-thai-san-level-2025",
    sourceLabel: "INTERNAL_POLICY",
    categorySlug: "thai-san",
    question: "FPT hỗ trợ thai sản bao nhiêu theo Level năm 2025?",
    answer:
      "Theo chính sách FPT năm 2025, mức hỗ trợ một lần khi sinh con là 5 triệu đồng ở Level 2, 15 triệu đồng ở Level 3 và 40 triệu đồng ở Level 4.\n\nBạn nộp giấy chứng sinh hoặc giấy khai sinh để công ty chi vào kỳ lương gần nhất. Khoản này chịu thuế thu nhập cá nhân và được tính riêng với chế độ BHXH và FTEL.",
    keywords: [
      "fpt",
      "ftel",
      "level",
      "hỗ trợ thai sản",
      "5 triệu",
      "15 triệu",
      "40 triệu",
    ],
    citations: [
      {
        title: "Chính sách hỗ trợ thai sản FPT 2025",
        sourceUrl: "/legal-updates/ftel-ho-tro-thai-san-level-2025",
      },
    ],
  },
  {
    slug: "luong-co-so-2-53-2026",
    categorySlug: "bhxh",
    question: "Lương cơ sở và trần đóng BHXH hiện nay là bao nhiêu?",
    answer:
      "Từ 01/7/2026 mức lương cơ sở là 2,53 triệu đồng/tháng (Nghị định 161/2026/NĐ-CP). Mức lương làm căn cứ đóng BHXH bắt buộc cao nhất = 20 lần mức tham chiếu = 50,6 triệu đồng/tháng (khoản 13 Điều 141 Luật BHXH). Công cụ tính lương trên cổng đã áp dụng mức mới.",
    keywords: ["lương cơ sở", "2,53", "50,6", "trần", "bhxh", "2026"],
    citations: [
      {
        title: "Tăng lương cơ sở 01/7/2026",
        sourceUrl: "/legal-updates/tang-luong-co-so-2-53-trieu-2026",
      },
      {
        title: "Cập nhật lương cơ bản — công cụ",
        sourceUrl: "/calculators/luong-co-ban",
      },
    ],
  },
  {
    slug: "nghi-dinh-168-thai-san-con-hai",
    categorySlug: "thai-san",
    question: "Sinh con thứ hai được nghỉ thai sản khi nào (Nghị định 168)?",
    answer:
      "Từ 01/07/2026, khi sinh con thứ hai, mẹ đủ điều kiện được nghỉ 7 tháng. Bố đang tham gia BHXH bắt buộc và đủ điều kiện được nghỉ 10 ngày làm việc.\n\nĐể áp dụng mốc này, tại thời điểm sinh, người mẹ phải đang có một con đẻ còn sống. Bạn cần kiểm tra thêm điều kiện hưởng thai sản theo quy định BHXH.",
    keywords: [
      "mấy tháng",
      "vợ sinh",
      "nghỉ bao lâu",
      "10 ngày",
      "7 tháng",
      "con thứ hai",
      "nghị định 168",
      "luật dân số",
      "sinh con hai",
    ],
    relatedSlugs: ["che-do-thai-san-tom-tat"],
    citations: [
      {
        title: "BHXH Việt Nam – Chế độ khi sinh con thứ hai",
        sourceUrl:
          "https://xaydungchinhsach.chinhphu.vn/nhung-dieu-can-biet-ve-che-do-thai-san-khi-sinh-con-thu-hai-119260704091055941.htm",
        legalArticle:
          "Điều 14 Luật Dân số 2025 và Điều 2 Nghị định 168/2026/NĐ-CP",
      },
      {
        title: "Luật BHXH 2024",
        sourceUrl:
          "https://congbao.chinhphu.vn/tai-ve-van-ban-so-41-2024-qh15-42576-51466?format=pdf",
        legalArticle: "Điều 50 và 53",
      },
    ],
  },
  {
    slug: "sang-loc-thai-nghen-2027",
    categorySlug: "thai-san",
    question: "Hỗ trợ sàng lọc thai nghén từ 2027 là gì?",
    answer:
      "Từ 01/01/2027, mức hỗ trợ cho gói sàng lọc khi mang thai tối đa là 900.000 đồng mỗi trường hợp. Gói này gồm sàng lọc Down, Edwards, Patau và Thalassemia.\n\nNếu bạn hỏi cho bé sau khi sinh, hãy xem phần hỗ trợ sàng lọc sơ sinh riêng.",
    keywords: ["sàng lọc", "down", "thalassemia", "900.000", "2027"],
    citations: [
      {
        title: "Nghị định 168/2026 — hỗ trợ sàng lọc",
        sourceUrl: "/legal-updates/nghi-dinh-168-2026-nd-cp-luat-dan-so",
      },
    ],
  },
  {
    slug: "hop-dong-lao-dong-dien-tu-2026",
    categorySlug: "bhxh",
    question:
      "Từ 01/7/2026 doanh nghiệp có bắt buộc dùng hợp đồng lao động điện tử?",
    answer:
      "Bạn không phải ký lại hợp đồng chỉ vì nền tảng hợp đồng lao động điện tử hoạt động từ 01/07/2026. Hợp đồng giấy hoặc điện tử đã ký vẫn tiếp tục có hiệu lực đến hết thời hạn.\n\nNghị định 337/2025/NĐ-CP khuyến khích doanh nghiệp dùng hợp đồng điện tử.",
    keywords: ["hợp đồng lao động", "điện tử", "337", "01/7/2026", "HĐLĐ"],
    citations: [
      {
        title: "Nghị định 337/2025 — HĐLĐ điện tử",
        sourceUrl: "/legal-updates/nghi-dinh-337-hop-dong-lao-dong-dien-tu",
      },
    ],
  },
  {
    slug: "nghi-om-benh",
    categorySlug: "om-dau",
    question: "Nghỉ ốm có được hưởng BHXH không?",
    answer:
      "Bạn có thể hưởng chế độ ốm đau nếu phải nghỉ làm để điều trị bệnh thông thường và đáp ứng điều kiện của BHXH.\n\nNếu khám ngoại trú, bạn có thể dùng giấy chứng nhận nghỉ việc hưởng BHXH. Nếu nằm viện, giấy ra viện là một trong những giấy tờ có thể dùng. Bạn gửi giấy tờ phù hợp cho nhân sự để làm hồ sơ.",
    keywords: [
      "hồ sơ",
      "chế độ",
      "giấy tờ",
      "ốm đau",
      "ốm",
      "nghỉ bệnh",
      "chứng nhận",
      "trợ cấp",
    ],
    citations: [
      {
        title: "Luật BHXH 2024 – Chế độ ốm đau",
        sourceUrl:
          "https://congbao.chinhphu.vn/tai-ve-van-ban-so-41-2024-qh15-42576-51466?format=pdf",
        legalArticle: "Điều 42 và 47",
      },
    ],
  },
  {
    slug: "nghi-viec-chot-bhxh",
    categorySlug: "nghi-viec",
    question: "Khi nghỉ việc, tôi cần làm gì để chốt sổ BHXH?",
    answer:
      "Khi nghỉ việc, bạn hãy nhờ công ty xác nhận quá trình đóng BHXH và kiểm tra xem có tháng nào còn thiếu. Bạn cũng nên hỏi thẻ BHYT còn dùng được đến ngày nào.\n\nNếu muốn nhận trợ cấp thất nghiệp, hãy kiểm tra điều kiện và hạn nộp hồ sơ ngay khi có quyết định nghỉ việc.",
    keywords: ["nghỉ việc", "chốt sổ", "một lần", "bảo lưu"],
    citations: [
      {
        title: "Luật Bảo hiểm xã hội 2024 — quyền lợi khi chấm dứt",
        sourceUrl:
          "https://thuvienphapluat.vn/van-ban/Bao-hiem/Luat-Bao-hiem-xa-hoi-2024-557190.aspx",
      },
    ],
  },
  {
    slug: "luat-bhxh-2024-2026",
    categorySlug: "bhxh",
    question: "Năm 2026, tôi cần tra cứu Luật BHXH nào?",
    answer:
      "Bạn có thể tra theo số 41/2024/QH15 để tìm Luật Bảo hiểm xã hội 2024. Khi đọc hướng dẫn năm 2026, hãy xem thêm ngày hiệu lực của văn bản áp dụng cho thời điểm bạn làm hồ sơ.",
    keywords: ["luật 2024", "2026", "mới nhất", "vbhn"],
    citations: [
      {
        title: "Luật BHXH 2024 — TLPL",
        sourceUrl:
          "https://thuvienphapluat.vn/van-ban/Bao-hiem/Luat-Bao-hiem-xa-hoi-2024-557190.aspx",
      },
      {
        title: "Tổng hợp Luật BHXH 2026 — TLPL",
        sourceUrl:
          "https://thuvienphapluat.vn/phap-luat-doanh-nghiep/bai-viet/luat-bao-hiem-xa-hoi-moi-nhat-2026-va-tong-hop-van-ban-huong-dan-20866.html",
      },
    ],
  },
  {
    slug: "phu-cap-khong-dong-bhxh",
    categorySlug: "bhxh",
    question: "Phụ cấp nào không tính vào mức đóng BHXH?",
    answer:
      "Các khoản hỗ trợ như tiền ăn giữa ca, xăng xe hay điện thoại có thể được loại khỏi lương tính đóng BHXH, tùy cách thỏa thuận và chi trả.\n\nBạn hãy đối chiếu từng dòng trên phiếu lương với hợp đồng và nhờ nhân sự giải thích khoản nào đã được tính vào lương đóng bảo hiểm.",
    keywords: ["phụ cấp", "không đóng", "14 khoản"],
    citations: [
      {
        title: "14 khoản phụ cấp không đóng BHXH — TLPL",
        sourceUrl:
          "https://thuvienphapluat.vn/phap-luat-doanh-nghiep/bai-viet/14-khoan-phu-cap-khong-dong-bhxh-tu-01-7-2025-14523.html",
      },
    ],
  },
  {
    slug: "huu-tri-dieu-kien",
    categorySlug: "huu-tri",
    question: "Điều kiện hưởng lương hưu là gì?",
    answer:
      "Bạn cần kiểm tra hai mốc là tuổi nghỉ hưu và tổng thời gian đã đóng BHXH. Nếu muốn nghỉ sớm, bạn cần đối chiếu thêm điều kiện nghỉ hưu trước tuổi.\n\nSố tiền nhận mỗi tháng còn phụ thuộc vào thời gian đóng và mức lương dùng để đóng BHXH.",
    keywords: ["hưu trí", "lương hưu", "tuổi nghỉ"],
    citations: [
      {
        title: "Luật Bảo hiểm xã hội 2024 — lương hưu",
        sourceUrl:
          "https://thuvienphapluat.vn/van-ban/Bao-hiem/Luat-Bao-hiem-xa-hoi-2024-557190.aspx",
        legalArticle: "Điều 64 và 65",
      },
    ],
  },
  {
    slug: "tai-nan-lao-dong-bhxh",
    categorySlug: "tai-nan",
    question: "Tai nạn lao động được BHXH chi trả những gì?",
    answer:
      "Bạn nên kiểm tra riêng phần viện phí và phần trợ cấp sau tai nạn. Hãy giữ bảng kê viện phí để đối chiếu phần BHYT đã thanh toán và phần công ty có trách nhiệm chi trả.\n\nQuyền lợi từ quỹ bảo hiểm tai nạn lao động còn phụ thuộc vào điều kiện hưởng và kết quả giám định mức suy giảm khả năng lao động.",
    keywords: ["tai nạn", "tnld", "bệnh nghề nghiệp"],
    citations: [
      {
        title: "Luật An toàn, vệ sinh lao động",
        sourceUrl:
          "https://vanban.chinhphu.vn/?classid=1&docid=180606&pageid=27160",
        legalArticle: "Điều 38, 45, 48 và 49",
      },
    ],
  },
  {
    slug: "tu-tang-tro-cap",
    categorySlug: "tu-tang",
    question: "Người thân được hưởng trợ cấp tử tuất khi nào?",
    answer:
      "Gia đình có thể đề nghị xem xét trợ cấp mai táng và trợ cấp tuất hằng tháng hoặc một lần khi người thân qua đời.\n\nĐể biết khoản nào phù hợp, hãy kiểm tra thời gian người thân đã đóng BHXH, tình trạng hưởng lương hưu và điều kiện của từng thân nhân.",
    keywords: ["tử tuất", "mai táng", "người thân", "tử vong"],
    citations: [
      {
        title: "Luật Bảo hiểm xã hội 2024 — tử tuất",
        sourceUrl:
          "https://thuvienphapluat.vn/van-ban/Bao-hiem/Luat-Bao-hiem-xa-hoi-2024-557190.aspx",
        legalArticle: "Điều 84 đến 89",
      },
    ],
  },
  {
    slug: "nguoi-phu-thuoc-giam-tru",
    categorySlug: "nguoi-phu-thuoc",
    question: "Người phụ thuộc có liên quan gì đến BHXH?",
    answer:
      "Đăng ký người phụ thuộc giúp bạn xét giảm trừ gia cảnh khi tính thuế thu nhập cá nhân. Việc đăng ký này không tự làm phát sinh nghĩa vụ đóng BHXH cho người phụ thuộc.",
    keywords: ["phụ thuộc", "giảm trừ", "gia cảnh"],
    citations: [
      {
        title: "Luật Thuế TNCN — giảm trừ gia cảnh (tham chiếu)",
        sourceUrl: "https://thuvienphapluat.vn/van-ban/Thue/",
      },
    ],
  },
  {
    slug: "qd-366-quy-trinh-thu-2026",
    categorySlug: "bhxh",
    question: "Quyết định 366/QĐ-BHXH (2026) là gì?",
    answer:
      "Nếu bạn đang làm thủ tục đóng bảo hiểm, cấp sổ BHXH hoặc cấp thẻ BHYT, Quyết định 366/QĐ-BHXH năm 2026 hướng dẫn quy trình tương ứng. Bạn có thể mở tài liệu bên dưới để kiểm tra thủ tục công ty đang thực hiện.",
    keywords: ["366", "quy trình thu", "2026"],
    citations: [
      {
        title: "366/QĐ-BHXH — PDF nội bộ FPT Telecom",
        sourceUrl: "/docs/366-QD-BHXH-2026.pdf",
      },
    ],
  },
];

function mergeCuratedFaqs(...groups: CuratedFaq[][]): CuratedFaq[] {
  const seen = new Set<string>();
  const merged: CuratedFaq[] = [];
  for (const group of groups) {
    for (const faq of group) {
      const key = faq.question.toLocaleLowerCase("vi-VN").trim();
      if (seen.has(key)) continue;
      seen.add(key);
      merged.push(faq);
    }
  }
  return merged;
}

/** FAQ tại /hoi-dap — HR soạn + nguồn chính thống BHYT/BHTN + LuatVietnam crawl. */
export const CURATED_FAQS: CuratedFaq[] = mergeCuratedFaqs(
  HAND_CURATED_FAQS,
  OFFICIAL_BHYT_BHTN_FAQS,
  LUATVIETNAM_BAO_HIEM_FAQS.map(referenceGuide),
);

const bySlug = new Map(CURATED_FAQS.map((f) => [f.slug, f]));

export function getCuratedFaqBySlug(slug: string): CuratedFaq | undefined {
  return bySlug.get(slug);
}

export function listCuratedFaqs(categorySlug?: string): CuratedFaq[] {
  if (!categorySlug) return CURATED_FAQS;
  return CURATED_FAQS.filter((f) => f.categorySlug === categorySlug);
}
