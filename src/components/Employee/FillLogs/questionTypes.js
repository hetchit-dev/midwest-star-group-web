// 1=descriptive  2=numeric  3=single-select  4=multi-select  5=media-upload
export const TYPE = {
  DESCRIPTIVE: 1,
  NUMERIC: 2,
  SINGLE_SELECT: 3,
  MULTI_SELECT: 4,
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
