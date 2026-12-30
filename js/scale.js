const SCALE_STEP = 25;
const MIN_SCALE = 25;
const MAX_SCALE = 100;

const uploadFormElement = document.querySelector('.img-upload__form');
const scaleValueElement = uploadFormElement.querySelector('.scale__control--value');
const scaleSmallerButtonElement = uploadFormElement.querySelector('.scale__control--smaller');
const scaleBiggerButtonElement = uploadFormElement.querySelector('.scale__control--bigger');
const previewImageElement = uploadFormElement.querySelector('.img-upload__preview img');

let currentScale = MAX_SCALE;

const updateScale = (scale) => {
  currentScale = scale;
  scaleValueElement.value = `${currentScale}%`;
  previewImageElement.style.transform = `scale(${currentScale / MAX_SCALE})`;
};

const onScaleSmallerClick = () => {
  if (currentScale > MIN_SCALE) {
    updateScale(currentScale - SCALE_STEP);
  }
};

const onScaleBiggerClick = () => {
  if (currentScale < MAX_SCALE) {
    updateScale(currentScale + SCALE_STEP);
  }
};

const initScale = () => {
  updateScale(MAX_SCALE);
  scaleSmallerButtonElement.addEventListener('click', onScaleSmallerClick);
  scaleBiggerButtonElement.addEventListener('click', onScaleBiggerClick);
};

const resetScale = () => {
  scaleSmallerButtonElement.removeEventListener('click', onScaleSmallerClick);
  scaleBiggerButtonElement.removeEventListener('click', onScaleBiggerClick);
  updateScale(MAX_SCALE);
};

export { initScale, resetScale };
