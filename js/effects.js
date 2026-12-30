const ORIGINAL_EFFECT = 'none';
const EFFECTS = {
  none: {
    min: 0,
    max: 100,
    step: 1,
    filter: 'none',
    unit: '',
    range: { min: 0, max: 100 },
  },
  chrome: {
    min: 0,
    max: 1,
    step: 0.1,
    filter: 'grayscale',
    unit: '',
    range: { min: 0, max: 1 },
  },
  sepia: {
    min: 0,
    max: 1,
    step: 0.1,
    filter: 'sepia',
    unit: '',
    range: { min: 0, max: 1 },
  },
  marvin: {
    min: 0,
    max: 100,
    step: 1,
    filter: 'invert',
    unit: '%',
    range: { min: 0, max: 100 },
  },
  phobos: {
    min: 0,
    max: 3,
    step: 0.1,
    filter: 'blur',
    unit: 'px',
    range: { min: 0, max: 3 },
  },
  heat: {
    min: 1,
    max: 3,
    step: 0.1,
    filter: 'brightness',
    unit: '',
    range: { min: 1, max: 3 },
  },
};

const uploadFormElement = document.querySelector('.img-upload__form');
const previewImageElement = uploadFormElement.querySelector('.img-upload__preview img');
const effectLevelContainerElement = uploadFormElement.querySelector('.img-upload__effect-level');
const effectLevelValueElement = effectLevelContainerElement.querySelector('.effect-level__value');
const sliderElement = effectLevelContainerElement.querySelector('.effect-level__slider');
const effectsListElement = uploadFormElement.querySelector('.effects__list');
const originalEffectRadioElement = uploadFormElement.querySelector('#effect-none');

let currentEffect = ORIGINAL_EFFECT;

const onSliderUpdate = (values) => {
  const value = parseFloat(values[0]);

  if (currentEffect === ORIGINAL_EFFECT) {
    effectLevelValueElement.value = '';
    previewImageElement.style.filter = 'none';
    return;
  }

  const effect = EFFECTS[currentEffect];
  effectLevelValueElement.value = value;
  previewImageElement.style.filter = `${effect.filter}(${value}${effect.unit})`;
};

const setEffect = (effectName) => {
  currentEffect = effectName;
  const effect = EFFECTS[currentEffect];

  effectLevelContainerElement.classList.toggle('hidden', currentEffect === ORIGINAL_EFFECT);
  sliderElement.noUiSlider.updateOptions({
    range: effect.range,
    start: effect.max,
    step: effect.step,
  });
};

const onEffectsChange = (evt) => {
  setEffect(evt.target.value);
};

const initEffects = () => {
  sliderElement.noUiSlider.off('update');
  sliderElement.noUiSlider.on('update', onSliderUpdate);
  effectsListElement.addEventListener('change', onEffectsChange);
};

const resetEffects = () => {
  effectsListElement.removeEventListener('change', onEffectsChange);
  sliderElement.noUiSlider.off('update');

  currentEffect = ORIGINAL_EFFECT;
  originalEffectRadioElement.checked = true;
  effectLevelContainerElement.classList.add('hidden');
  sliderElement.noUiSlider.updateOptions({
    range: EFFECTS[ORIGINAL_EFFECT].range,
    start: EFFECTS[ORIGINAL_EFFECT].max,
    step: EFFECTS[ORIGINAL_EFFECT].step,
  });

  effectLevelValueElement.value = '';
  previewImageElement.style.filter = 'none';
};

noUiSlider.create(sliderElement, {
  range: EFFECTS[ORIGINAL_EFFECT].range,
  start: EFFECTS[ORIGINAL_EFFECT].max,
  step: EFFECTS[ORIGINAL_EFFECT].step,
  connect: 'lower',
});

resetEffects();

export { initEffects, resetEffects };
