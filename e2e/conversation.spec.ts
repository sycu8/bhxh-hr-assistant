import { test, expect } from "@playwright/test";
import { gotoStable } from "./helpers";

test("follow-up stays in the tab, updates when the subject changes and clears", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await gotoStable(page, "/search?q=dieu+kien+huong+thai+san");
  const card = page.getByLabel("Kết quả trả lời");
  await expect(card).toContainText("6 tháng");
  for (const [question, expected] of [
    ["hồ sơ gồm những gì?", "giấy khai sinh"],
    ["còn chồng thì sao?", "5 ngày"],
    ["ho so bao hien that nghip", "Mẫu số 10"],
    ["nhận bao nhiêu tiền?", "60%"],
  ]) {
    await page.getByLabel("Hỏi tiếp", { exact: true }).fill(question);
    await page.getByRole("button", { name: "Gửi", exact: true }).click();
    await expect(card).toContainText(expected);
  }
  await page.getByText("Xem 4 lượt trước").click();
  await expect(
    page.getByText("còn chồng thì sao?", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Hỏi chuyện mới" }).click();
  await expect(card).toHaveCount(0);
  await expect(page.getByLabel("Từ khóa tra cứu")).toHaveValue("");
  await expect(page).toHaveURL(/\/search$/);
});
