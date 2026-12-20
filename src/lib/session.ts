// Lembra o consultório de quem entrou, para não perguntar ao servidor a cada tela.
const clinicByUser = new Map<string, string>();
export const rememberedClinic = (userId: string) => clinicByUser.get(userId);
export const rememberClinic = (userId: string, clinicId: string) => void clinicByUser.set(userId, clinicId);
export const forgetClinic = (userId: string) => void clinicByUser.delete(userId);
