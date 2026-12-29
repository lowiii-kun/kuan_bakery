export const GROUPS: [string, [string, string][]][] = [
  ["Customer site", [["tagline", "Tagline"], ["heading", "Main heading"], ["subheading", "Subheading"], ["announcement", "Announcement (blank hides it)"], ["about", "About your bakery"], ["hours", "Top message (blank shows: Ready to accept orders anytime)"], ["pickupAddress", "Pick-up address"], ["closedNotice", "Message while ordering is paused"]]],
  ["Contact us", [["ownerName", "Your name"], ["ownerPhone", "Your mobile number"], ["ownerEmail", "Email shown to customers"], ["facebook", "Facebook or Messenger link for chat"]]],
  ["Payment", [["gcashName", "GCash account name"], ["gcashNumber", "GCash number (blank turns GCash off)"], ["gcashNote", "GCash payment instructions"]]],
  ["Receipts and email", [["thanks", "Thank-you note on receipts"], ["prefix", "Order code prefix (BK if blank)"], ["alertEmail", "Send new orders to this email"], ["senderName", "Sender name on emails"], ["replyTo", "Reply-to email"]]],
];
export const TEXT_KEYS = GROUPS.flatMap(([, fields]) => fields.map(([key]) => key));
