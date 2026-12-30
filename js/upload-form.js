import { isEscapeKey, setModalVisibility } from './util.js';
import { sendData } from './api.js';
import { initScale, resetScale } from './scale.js';
import { initEffects, resetEffects } from './effects.js';

const FILE_TYPES = ['gif', 'jpg', 'jpeg', 'png', 'webp'];
const DEFAULT_PREVIEW_SRC = 'img/upload-default-image.jpg';
const HASHTAG_REGEXP = /^#[a-zа-яё0-9]{1,19}$/i;
const MAX_HASHTAGS = 5;
const MAX_COMMENT_LENGTH = 140;

const uploadFormElement = document.querySelector('.img-upload__form');
const uploadInputElement = uploadFormElement.querySelector('#upload-file');
const uploadOverlayElement = uploadFormElement.querySelector('.img-upload__overlay');
const uploadCancelButtonElement = uploadFormElement.querySelector('.img-upload__cancel');
const uploadSubmitButtonElement = uploadFormElement.querySelector('.img-upload__submit');
const previewImageElement = uploadFormElement.querySelector('.img-upload__preview img');
const effectPreviewElements = uploadFormElement.querySelectorAll('.effects__preview');
const hashtagsInputElement = uploadFormElement.querySelector('.text__hashtags');
const descriptionInputElement = uploadFormElement.querySelector('.text__description');
const successTemplateElement = document.querySelector('#success').content.querySelector('.success');
const errorTemplateElement = document.querySelector('#error').content.querySelector('.error');
const textFieldElements = [hashtagsInputElement, descriptionInputElement];

const pristine = new Pristine(uploadFormElement, {
  classTo: 'img-upload__field-wrapper',
  errorTextParent: 'img-upload__field-wrapper',
});

let previewUrl = null;
let messageElement = null;
let previousFocusedElement = null;
let messageEventsController = null;
let documentEventsController = null;
let uploadEventsController = null;
let uploadRequestController = null;

const getHashtags = (value) => value.trim().split(/\s+/).filter(Boolean);

const validateHashtagsCount = (value) => getHashtags(value).length <= MAX_HASHTAGS;

const validateHashtagsFormat = (value) =>
  getHashtags(value).every((hashtag) => HASHTAG_REGEXP.test(hashtag));

const validateHashtagsUnique = (value) => {
  const hashtags = getHashtags(value).map((hashtag) => hashtag.toLowerCase());
  const uniqueHashtags = new Set(hashtags);

  return uniqueHashtags.size === hashtags.length;
};

const validateComment = (value) => value.length <= MAX_COMMENT_LENGTH;

pristine.addValidator(hashtagsInputElement, validateHashtagsCount, `Не более ${MAX_HASHTAGS} хэштегов`);
pristine.addValidator(
  hashtagsInputElement,
  validateHashtagsFormat,
  'Хэштег должен начинаться с # и содержать только буквы и цифры (до 20 символов)'
);
pristine.addValidator(hashtagsInputElement, validateHashtagsUnique, 'Хэштеги не должны повторяться');
pristine.addValidator(
  descriptionInputElement,
  validateComment,
  `Комментарий не должен быть длиннее ${MAX_COMMENT_LENGTH} символов`
);

const revokePreviewUrl = () => {
  if (previewUrl !== null) {
    URL.revokeObjectURL(previewUrl);
    previewUrl = null;
  }
};

const setPreview = (file) => {
  revokePreviewUrl();
  previewUrl = URL.createObjectURL(file);
  previewImageElement.src = previewUrl;

  effectPreviewElements.forEach((effectPreviewElement) => {
    effectPreviewElement.style.backgroundImage = `url("${previewUrl}")`;
  });
};

const resetPreview = () => {
  revokePreviewUrl();
  previewImageElement.src = DEFAULT_PREVIEW_SRC;

  effectPreviewElements.forEach((effectPreviewElement) => {
    effectPreviewElement.style.backgroundImage = '';
  });
};

const resetUploadForm = () => {
  uploadFormElement.reset();
  pristine.reset();
  uploadSubmitButtonElement.disabled = false;
  uploadInputElement.value = '';
  resetPreview();
  resetScale();
  resetEffects();
};

const deactivateDocumentKeydown = () => {
  if (documentEventsController !== null) {
    documentEventsController.abort();
    documentEventsController = null;
  }
};

const closeUploadForm = () => {
  if (uploadRequestController !== null) {
    uploadRequestController.abort();
    uploadRequestController = null;
  }

  setModalVisibility(uploadOverlayElement, false);
  deactivateDocumentKeydown();

  if (uploadEventsController !== null) {
    uploadEventsController.abort();
    uploadEventsController = null;
  }

  resetUploadForm();
};

const closeMessage = () => {
  if (messageElement === null) {
    return;
  }

  if (messageEventsController !== null) {
    messageEventsController.abort();
    messageEventsController = null;
  }

  messageElement.remove();
  messageElement = null;

  if (uploadOverlayElement.classList.contains('hidden')) {
    deactivateDocumentKeydown();
  }

  if (previousFocusedElement !== null) {
    previousFocusedElement.focus();
    previousFocusedElement = null;
  }
};

const onMessageButtonClick = () => {
  closeMessage();
};

const onMessageBackdropClick = (evt) => {
  if (evt.target === messageElement) {
    closeMessage();
  }
};

const onDocumentKeydown = (evt) => {
  if (!isEscapeKey(evt)) {
    return;
  }

  if (messageElement !== null) {
    evt.preventDefault();
    closeMessage();
    return;
  }

  if (textFieldElements.includes(document.activeElement)) {
    return;
  }

  if (!uploadOverlayElement.classList.contains('hidden')) {
    evt.preventDefault();
    closeUploadForm();
  }
};

const activateDocumentKeydown = () => {
  if (documentEventsController !== null) {
    return;
  }

  documentEventsController = new AbortController();
  document.addEventListener('keydown', onDocumentKeydown, {
    signal: documentEventsController.signal,
  });
};

const showMessage = (templateElement, buttonSelector) => {
  if (messageElement !== null) {
    closeMessage();
  }

  messageElement = templateElement.cloneNode(true);
  const messageButtonElement = messageElement.querySelector(buttonSelector);
  previousFocusedElement = document.activeElement;
  messageEventsController = new AbortController();

  const messageEventOptions = { signal: messageEventsController.signal };
  messageButtonElement.addEventListener('click', onMessageButtonClick, messageEventOptions);
  messageElement.addEventListener('click', onMessageBackdropClick, messageEventOptions);

  document.body.append(messageElement);
  activateDocumentKeydown();
  messageButtonElement.focus();
};

const showSuccessMessage = () => {
  showMessage(successTemplateElement, '.success__button');
};

const showErrorMessage = () => {
  showMessage(errorTemplateElement, '.error__button');
};

const isImageFile = (file) => {
  const fileExtension = file.name.split('.').pop().toLowerCase();
  return FILE_TYPES.includes(fileExtension);
};

const onUploadCancelClick = (evt) => {
  evt.preventDefault();
  closeUploadForm();
};

const onUploadFormSubmit = (evt) => {
  evt.preventDefault();

  if (uploadSubmitButtonElement.disabled || !pristine.validate()) {
    return;
  }

  uploadSubmitButtonElement.disabled = true;
  const requestController = new AbortController();
  uploadRequestController = requestController;

  sendData(new FormData(uploadFormElement), requestController.signal)
    .then(() => {
      if (uploadRequestController !== requestController) {
        return;
      }

      uploadRequestController = null;
      closeUploadForm();
      showSuccessMessage();
    })
    .catch((error) => {
      if (uploadRequestController === requestController && error.name !== 'AbortError') {
        showErrorMessage();
      }
    })
    .finally(() => {
      if (uploadRequestController === requestController) {
        uploadRequestController = null;
        uploadSubmitButtonElement.disabled = false;
      }
    });
};

const openUploadForm = (file) => {
  setPreview(file);
  setModalVisibility(uploadOverlayElement, true);
  initScale();
  initEffects();

  uploadEventsController = new AbortController();
  const eventOptions = { signal: uploadEventsController.signal };
  uploadFormElement.addEventListener('submit', onUploadFormSubmit, eventOptions);
  uploadCancelButtonElement.addEventListener('click', onUploadCancelClick, eventOptions);
  activateDocumentKeydown();
};

const onFileInputChange = () => {
  const [file] = uploadInputElement.files;

  if (!file || !isImageFile(file)) {
    uploadInputElement.value = '';
    return;
  }

  openUploadForm(file);
};

uploadInputElement.addEventListener('change', onFileInputChange);
