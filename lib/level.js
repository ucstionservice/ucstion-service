// 商家等级计算规则,独立成一个文件,以后要调整晋级门槛只改这里
export function calculateLevel({ completedOrders, rating, complaintCount = 0 }) {
  if (complaintCount >= 5 || rating.average < 2.5) return "bronze";
  if (completedOrders >= 300 && rating.average >= 4.7) return "diamond";
  if (completedOrders >= 100 && rating.average >= 4.5) return "gold";
  if (completedOrders >= 20 && rating.average >= 4.0) return "silver";
  return "bronze";
}

export const LEVEL_LABEL = {
  bronze: "铜牌",
  silver: "银牌",
  gold: "金牌",
  diamond: "钻石",
};
