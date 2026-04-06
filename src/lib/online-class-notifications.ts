const LAST_SEEN_SCHEDULE_KEY = "online_class_last_seen_schedule";
const LAST_SEEN_CHAT_KEY = "online_class_last_seen_chat";

function getScheduledClasses(): { id: string; createdAt: string; form: string }[] {
  const saved = localStorage.getItem("scheduled_classes");
  return saved ? JSON.parse(saved) : [];
}

function getChatMessages(): { id: string; timestamp: string }[] {
  const saved = localStorage.getItem("class_chat_messages");
  return saved ? JSON.parse(saved) : [];
}

export function getOnlineClassNotificationCount(userName: string, studentForm?: string): number {
  const lastSeenSchedule = localStorage.getItem(`${LAST_SEEN_SCHEDULE_KEY}_${userName}`) || "0";
  const lastSeenChat = localStorage.getItem(`${LAST_SEEN_CHAT_KEY}_${userName}`) || "0";

  const classes = getScheduledClasses();
  const messages = getChatMessages();

  const relevantClasses = studentForm
    ? classes.filter(c => c.form === "All Forms" || c.form === studentForm)
    : classes;

  const newClasses = relevantClasses.filter(c => c.id > lastSeenSchedule).length;
  const newMessages = messages.filter(m => m.id > lastSeenChat).length;

  return newClasses + newMessages;
}

export function markOnlineClassSeen(userName: string) {
  const classes = getScheduledClasses();
  const messages = getChatMessages();

  const maxClassId = classes.length > 0 ? Math.max(...classes.map(c => parseInt(c.id) || 0)).toString() : "0";
  const maxMsgId = messages.length > 0 ? Math.max(...messages.map(m => parseInt(m.id) || 0)).toString() : "0";

  localStorage.setItem(`${LAST_SEEN_SCHEDULE_KEY}_${userName}`, maxClassId);
  localStorage.setItem(`${LAST_SEEN_CHAT_KEY}_${userName}`, maxMsgId);
}
