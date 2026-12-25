/** Some older database imports still contain unavailable catalog links. */
export function publicSource(value?: string | null) {
  if (!value || /[\\\x00-\x1f]/.test(value)) return undefined;
  if (/^\/(?!\/)/.test(value)) return value;
  if (!/^https?:\/\//i.test(value)) return undefined;
  try {
    const { hostname, pathname } = new URL(value);
    if (/(^|\.)(thuvienphapluat\.vn|molisa\.gov\.vn)$/i.test(hostname)) return undefined;
    if (hostname === "luatvietnam.vn" && pathname === "/tim-van-ban.html") return undefined;
    return value;
  } catch {
    return undefined;
  }
}
