import { cite } from "./policy-sources";
import type { CuratedFaq } from "./curated-faqs";

export const BHTN_SOURCE = cite("jobs", "Điều 38 và 39");
export const BHTN_CONDITIONS =
  "Bạn có thể nhận trợ cấp nếu nghỉ việc đúng luật, chưa đủ điều kiện hưởng lương hưu và đáp ứng các điều kiện về thời gian đóng, hồ sơ và tình trạng việc làm.\n\nThông thường, bạn cần đóng BHTN ít nhất 12 tháng trong 24 tháng trước khi nghỉ. Với hợp đồng từ đủ 1 tháng đến dưới 12 tháng, khoảng xét là 36 tháng.\n\nBạn cần nộp đủ hồ sơ trong 3 tháng kể từ khi nghỉ và không thuộc trường hợp bị loại trừ trong 10 ngày làm việc kể từ khi nộp, chẳng hạn đã có việc mới thuộc diện đóng BHXH bắt buộc.";

export const OFFICIAL_BHYT_BHTN_FAQS: CuratedFaq[] = [
  {
    slug: "official-bhyt-ty-le-dong-2026",
    categorySlug: "bhyt",
    question:
      "Tỷ lệ đóng BHYT của người lao động và doanh nghiệp năm 2026 là bao nhiêu?",
    answer:
      "Với người lao động thuộc nhóm đóng BHYT cùng doanh nghiệp, bạn đóng 1,5% và công ty đóng 3% trên tiền lương làm căn cứ đóng BHYT.\n\nKhi xem phiếu lương, bạn chỉ cần đối chiếu phần 1,5% của mình.",
    keywords: ["tỷ lệ", "đóng", "bhyt", "1.5%", "3%", "2026"],
    sourceLabel: "OFFICIAL_LAW",
    citations: [cite("medical")],
  },
  {
    slug: "official-bhyt-the-dien-tu-2025",
    categorySlug: "bhyt",
    question: "Thẻ BHYT điện tử và thẻ giấy có giá trị như nhau không?",
    answer:
      "Có. Thẻ BHYT bản điện tử và bản giấy có giá trị pháp lý như nhau. Bạn có thể kiểm tra thẻ điện tử trên VssID hoặc VNeID. Nếu chưa sử dụng được thẻ điện tử, hãy liên hệ cơ quan BHXH để được hướng dẫn theo trường hợp của bạn.",
    keywords: ["thẻ điện tử", "vssid", "thẻ giấy", "cấp đổi"],
    sourceLabel: "OFFICIAL_LAW",
    citations: [cite("health", "Điều 16"), cite("medical")],
  },
  {
    slug: "official-bhyt-noi-dk-kcb-ban-dau",
    categorySlug: "bhyt",
    question: "Nơi khám chữa bệnh ban đầu ghi trên thẻ BHYT là gì?",
    answer:
      "Đó là cơ sở y tế bạn đăng ký để khám BHYT ban đầu. Bạn có thể xem tên cơ sở trên thông tin thẻ.\n\nNếu định khám ở nơi khác, hãy hỏi trước về mức hưởng và giấy tờ cần mang theo.",
    keywords: ["đăng ký", "kcb ban đầu", "nơi khám", "tuyến"],
    sourceLabel: "OFFICIAL_LAW",
    citations: [cite("medical")],
  },
  {
    slug: "official-bhyt-muc-huong-theo-nhom",
    categorySlug: "bhyt",
    question: "Mức hưởng BHYT khi đi khám phụ thuộc vào điều gì?",
    answer:
      "Số tiền BHYT trả phụ thuộc vào nhóm quyền lợi trên thẻ, nơi bạn đi khám và những dịch vụ thuộc phạm vi chi trả.\n\nĐể biết mình còn phải trả bao nhiêu, bạn có thể nhờ bệnh viện tách phần cùng chi trả và các dịch vụ ngoài phạm vi BHYT.",
    keywords: ["mức hưởng", "đồng chi trả", "80%", "100%", "nhóm đối tượng"],
    sourceLabel: "OFFICIAL_LAW",
    citations: [cite("health", "Điều 22")],
  },
  {
    slug: "official-bhyt-chuyen-tuyen",
    categorySlug: "bhyt",
    question: "Khi nào cần giấy chuyển tuyến BHYT và tái khám có cần không?",
    answer:
      "Nếu được chuyển đến cơ sở khác, bạn hãy hỏi nơi đang điều trị về phiếu chuyển. Nếu quay lại theo lịch hẹn, hãy kiểm tra ngày khám và tên bệnh viện trên phiếu hẹn khám lại.\n\nKhi đổi bệnh viện, khám bệnh khác hoặc lỡ ngày hẹn, bạn nên xác nhận lại giấy tờ cần mang trước khi đi.",
    keywords: ["chuyển tuyến", "tái khám", "giấy chuyển tuyến"],
    sourceLabel: "OFFICIAL_LAW",
    citations: [cite("medical")],
  },
  {
    slug: "official-bhyt-thoi-gian-lien-tuc",
    categorySlug: "bhyt",
    question:
      "Tham gia BHYT bao lâu thì được hưởng 100% chi phí khám chữa bệnh?",
    answer:
      "Đủ 5 năm tham gia BHYT liên tục mới là một trong các điều kiện. Bạn cần kiểm tra thêm số tiền cùng chi trả trong năm có vượt 6 lần mức tham chiếu hay chưa và lần khám có thuộc trường hợp được tính hay không.\n\nMức hưởng 100% chỉ áp dụng trong phạm vi BHYT chi trả khi bạn đáp ứng đủ điều kiện.",
    keywords: ["5 năm", "liên tục", "100%", "gián đoạn"],
    sourceLabel: "OFFICIAL_LAW",
    citations: [cite("health", "Điều 22"), cite("medical")],
  },
  {
    slug: "official-bhyt-nghi-viec-con-huong",
    categorySlug: "bhyt",
    question: "Nghỉ việc rồi thẻ BHYT còn dùng được không?",
    answer:
      "Bạn vẫn có thể dùng thẻ nếu thẻ còn giá trị tại ngày đi khám. Hãy kiểm tra thời hạn thực tế sau khi công ty báo giảm, vì ngày nghỉ việc và ngày thẻ hết hạn có thể khác nhau.\n\nNếu sắp hết hạn, bạn nên kiểm tra mình sẽ tiếp tục tham gia BHYT theo nhóm nào để tránh bị gián đoạn.",
    keywords: ["nghỉ việc", "hết hạn", "thẻ còn hiệu lực"],
    sourceLabel: "OFFICIAL_LAW",
    citations: [
      {
        title: "Cổng Chính phủ – Thời hạn thẻ BHYT sau khi nghỉ việc",
        sourceUrl:
          "https://chinhsachonline.chinhphu.vn/the-bhyt-co-con-gia-tri-su-dung-sau-khi-nghi-viec-22841.htm",
      },
    ],
  },
  {
    slug: "official-bhyt-ho-gia-dinh",
    categorySlug: "bhyt",
    question: "Mua BHYT theo hộ gia đình là gì và ai được tham gia?",
    answer:
      "Nếu bạn chưa tham gia BHYT ở công ty và chưa thuộc nhóm khác, bạn có thể kiểm tra diện tham gia theo hộ gia đình tại nơi thường trú hoặc tạm trú.\n\nHãy cho điểm thu biết những ai trong hộ đã có thẻ để họ hướng dẫn phần còn lại.",
    keywords: ["hộ gia đình", "mua bhyt", "thành viên"],
    sourceLabel: "OFFICIAL_LAW",
    citations: [cite("medical")],
  },
  {
    slug: "official-bhyt-cap-lai-doi-the",
    categorySlug: "bhyt",
    question: "Tôi làm mất hoặc hỏng thẻ BHYT, xin cấp lại thế nào?",
    answer:
      "Nếu mất hoặc làm hỏng thẻ, bạn hãy kiểm tra thẻ điện tử trên VssID trước. Nếu thông tin chưa đúng, bạn có thể đề nghị cơ quan BHXH điều chỉnh hoặc nhờ nhân sự hỗ trợ làm thủ tục.",
    keywords: ["cấp lại", "đổi thẻ", "mất thẻ", "hỏng thẻ"],
    sourceLabel: "OFFICIAL_LAW",
    citations: [cite("medical")],
  },
  {
    slug: "official-bhyt-nghi-khong-luong",
    categorySlug: "bhyt",
    question: "Tháng nghỉ không lương từ 14 ngày có phải đóng BHYT không?",
    answer:
      "Nếu nghỉ không lương vì việc riêng từ 14 ngày làm việc trong tháng, bạn nên hỏi nhân sự công ty còn đóng BHYT cho bạn đến ngày nào. Trong thời gian nghỉ, bạn có thể tự đóng để duy trì quyền lợi khám chữa bệnh.\n\nNếu bạn nghỉ ốm hoặc thai sản, hãy kiểm tra theo chế độ tương ứng.",
    keywords: ["nghỉ không lương", "14 ngày", "đóng bhyt"],
    sourceLabel: "OFFICIAL_LAW",
    citations: [
      {
        title: "Chính phủ – Duy trì BHYT khi nghỉ không lương",
        sourceUrl:
          "https://xaydungchinhsach.chinhphu.vn/nguoi-lao-dong-can-lam-gi-de-dam-bao-quyen-loi-bhxh-bhyt-khi-nghi-khong-luong-tu-14-ngay-tro-len-thang-119260618151455863.htm",
      },
    ],
  },
  {
    slug: "official-bhtn-ty-le-dong",
    categorySlug: "bhtn",
    question:
      "Tỷ lệ đóng BHTN của người lao động và doanh nghiệp là bao nhiêu?",
    answer:
      "Thông thường bạn đóng 1% và công ty đóng thêm 1% trên mức lương làm căn cứ đóng BHTN. Khi xem bảng lương, hãy đối chiếu riêng phần công ty trừ vào lương của bạn.",
    keywords: ["tỷ lệ", "đóng", "bhtn", "1%"],
    sourceLabel: "OFFICIAL_LAW",
    citations: [cite("unemployment")],
  },
  {
    slug: "official-bhtn-dieu-kien-huong",
    categorySlug: "bhtn",
    question: "Tôi cần đáp ứng điều kiện nào để nhận trợ cấp thất nghiệp?",
    answer: BHTN_CONDITIONS,
    keywords: ["điều kiện", "12 tháng", "24 tháng", "3 tháng", "hồ sơ"],
    sourceLabel: "OFFICIAL_LAW",
    citations: [BHTN_SOURCE],
  },
  {
    slug: "official-bhtn-muc-tro-cap",
    categorySlug: "bhtn",
    question: "Mức trợ cấp thất nghiệp tính như thế nào?",
    answer:
      "Mỗi tháng, bạn được hưởng 60% mức lương bình quân của 6 tháng đóng BHTN gần nhất trước khi nghỉ. Mức trợ cấp tối đa bằng 5 lần lương tối thiểu vùng áp dụng trong tháng cuối bạn đóng BHTN.\n\nNếu đã đóng từ 12 đến 36 tháng, bạn được hưởng 3 tháng trợ cấp. Sau đó, cứ đóng thêm đủ 12 tháng, bạn được hưởng thêm 1 tháng, tối đa 12 tháng.",
    keywords: [
      "bao nhiêu tiền",
      "mấy tháng",
      "bao lâu",
      "cách tính",
      "mức trợ cấp",
      "60%",
      "bình quân",
      "6 tháng",
    ],
    sourceLabel: "OFFICIAL_LAW",
    citations: [BHTN_SOURCE],
  },
  {
    slug: "official-bhtn-ho-so",
    categorySlug: "bhtn",
    question: "Hồ sơ hưởng trợ cấp thất nghiệp gồm những gì?",
    answer:
      "Nếu nộp trực tiếp, bạn chuẩn bị đơn theo Mẫu số 10, giấy tờ xác nhận chấm dứt việc làm và sổ BHXH. Với hợp đồng từ đủ 1 tháng đến dưới 12 tháng, hãy dùng bản chính hoặc bản sao có chứng thực của hợp đồng đó.\n\nBạn có thể nộp tại tổ chức dịch vụ việc làm công nơi muốn nhận trợ cấp. Nếu nộp qua Cổng Dịch vụ công Quốc gia, hãy đính kèm bản chụp hoặc bản điện tử của giấy tờ xác nhận nghỉ việc.",
    keywords: [
      "giấy tờ",
      "nộp ở đâu",
      "thủ tục",
      "làm hồ sơ",
      "hồ sơ BHTN",
      "thủ tục hưởng BHTN",
      "hồ sơ",
      "đơn",
      "sổ bhxh",
      "chấm dứt hđlđ",
    ],
    sourceLabel: "OFFICIAL_LAW",
    citations: [
      {
        title: "Nghị định 374/2025/NĐ-CP",
        sourceUrl:
          "https://congbaocdn.chinhphu.vn/180507251028987904/2026/1/27/374signed-1769487531624346303243.pdf#page=16",
        legalArticle: "Điều 14",
      },
    ],
  },
  {
    slug: "official-bhtn-khong-duoc-huong",
    categorySlug: "bhtn",
    question: "Trường hợp nào không được hưởng trợ cấp thất nghiệp?",
    answer:
      "Bạn không đủ điều kiện nếu đơn phương nghỉ việc trái luật hoặc đã đủ điều kiện hưởng lương hưu khi nghỉ. Việc đóng chưa đủ thời gian hoặc nộp hồ sơ quá hạn cũng có thể khiến bạn không được hưởng.\n\nTrong 10 ngày làm việc kể từ khi nộp hồ sơ, bạn còn phải đáp ứng các điều kiện tại Điều 38, chẳng hạn chưa có việc làm mới thuộc diện tham gia BHXH bắt buộc.",
    keywords: ["không được hưởng", "tự nghỉ", "từ chối việc"],
    sourceLabel: "OFFICIAL_LAW",
    citations: [BHTN_SOURCE],
  },
  {
    slug: "official-bhtn-hoc-nghe",
    categorySlug: "bhtn",
    question: "Đang nhận trợ cấp thất nghiệp, tôi có thể đăng ký học nghề không?",
    answer:
      "Bạn có thể đăng ký học nghề khi đang nhận trợ cấp thất nghiệp. Hãy hỏi nơi đang giải quyết trợ cấp về khóa học, cơ sở đào tạo và phần chi phí được hỗ trợ trước khi đăng ký.",
    keywords: ["học nghề", "học phí", "đào tạo"],
    sourceLabel: "OFFICIAL_LAW",
    citations: [cite("jobs", "Điều 37")],
  },
  {
    slug: "official-bhtn-cham-dong",
    categorySlug: "bhtn",
    question: "Công ty chậm đóng BHTN, tôi cần kiểm tra gì?",
    answer:
      "Nếu thấy công ty chậm đóng BHTN, bạn hãy lưu bảng lương và đối chiếu những tháng bị thiếu với nhân sự.\n\nViệc xử lý còn tùy vào thời gian và lý do chậm đóng. Bạn có thể xem quy định về trách nhiệm của công ty trong Nghị định 274/2025/NĐ-CP.",
    keywords: ["chậm đóng", "trốn đóng", "phạt", "274/2025"],
    sourceLabel: "OFFICIAL_LAW",
    hrEscalation:
      "Liên hệ phòng C&B nếu phát hiện thiếu tháng đóng BHTN trên sổ.",
    citations: [cite("delayed")],
  },
  {
    slug: "official-bhtn-sa-thai-tu-nghi",
    categorySlug: "bhtn",
    question: "Bị sa thải và tự nghỉ việc có cùng quyền lợi BHTN không?",
    answer:
      "Bạn vẫn có thể được xét hưởng trợ cấp nếu tự nghỉ đúng luật hoặc bị sa thải. Hãy kiểm tra lý do và ngày chấm dứt hợp đồng trên giấy tờ của công ty.\n\nNếu bạn đơn phương chấm dứt hợp đồng trái luật thì không đủ điều kiện. Các trường hợp khác vẫn cần đáp ứng yêu cầu về thời gian đóng, hạn nộp và tình trạng việc làm.",
    keywords: ["sa thải", "tự nghỉ", "chấm dứt hđlđ"],
    sourceLabel: "OFFICIAL_LAW",
    citations: [BHTN_SOURCE],
  },
  {
    slug: "official-bhtn-bao-cao-dinh-ky",
    categorySlug: "bhtn",
    question: "Trong thời gian hưởng trợ cấp thất nghiệp phải làm gì định kỳ?",
    answer:
      "Mỗi tháng, bạn cần thông báo tình hình tìm việc cho tổ chức dịch vụ việc làm công nơi mình đang nhận trợ cấp. Bạn nên lưu lịch hẹn ngay khi nhận quyết định để tránh bị tạm dừng chi trả.",
    keywords: ["báo cáo", "tìm việc", "hằng tháng", "trung tâm việc làm"],
    sourceLabel: "OFFICIAL_LAW",
    citations: [cite("jobs", "Điều 40–41")],
  },
];

export function countOfficialBhytBhtnFaqs() {
  const bhyt = OFFICIAL_BHYT_BHTN_FAQS.filter(
    (f) => f.categorySlug === "bhyt",
  ).length;
  const bhtn = OFFICIAL_BHYT_BHTN_FAQS.filter(
    (f) => f.categorySlug === "bhtn",
  ).length;
  return { bhyt, bhtn, total: OFFICIAL_BHYT_BHTN_FAQS.length };
}
