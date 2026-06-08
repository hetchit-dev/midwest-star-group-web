// 1=descriptive  2=single-select  3=multi-select  4=numeric  5=media-upload
export const TYPE = {
  DESCRIPTIVE: 1,
  SINGLE_SELECT: 2,
  MULTI_SELECT: 3,
  NUMERIC: 4,
  MEDIA_UPLOAD: 5,
};

export function isAcknowledgement(q) {
  const byTitle = (q.title || "").toLowerCase().includes("acknowledge");
  const byMinSelect =
    q.questionType === TYPE.MULTI_SELECT &&
    q.minSelect != null &&
    (q.options || []).length > 0 &&
    q.minSelect >= (q.options || []).length;
  return byTitle || byMinSelect;
}

export function isRequired(q) {
  return q.questionType === TYPE.MEDIA_UPLOAD || isAcknowledgement(q);
}
