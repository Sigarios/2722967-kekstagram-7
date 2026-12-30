import { isEscapeKey, setModalVisibility } from './util.js';

const COMMENTS_PER_PAGE = 5;
const AVATAR_SIZE = 35;

const bigPictureElement = document.querySelector('.big-picture');
const bigPictureImageElement = bigPictureElement.querySelector('.big-picture__img img');
const likesCountElement = bigPictureElement.querySelector('.likes-count');
const socialCommentsElement = bigPictureElement.querySelector('.social__comments');
const socialCaptionElement = bigPictureElement.querySelector('.social__caption');
const socialCommentCountElement = bigPictureElement.querySelector('.social__comment-count');
const shownCommentsCountElement = bigPictureElement.querySelector('.social__comment-shown-count');
const totalCommentsCountElement = bigPictureElement.querySelector('.social__comment-total-count');
const commentsLoaderElement = bigPictureElement.querySelector('.comments-loader');
const cancelButtonElement = bigPictureElement.querySelector('.big-picture__cancel');
const commentTemplateElement = socialCommentsElement.querySelector('.social__comment');

let currentComments = [];
let shownCommentsCount = 0;
let pictureEventsController = null;

const createCommentElement = (comment) => {
  const commentElement = commentTemplateElement.cloneNode(true);
  const avatarElement = commentElement.querySelector('.social__picture');
  const textElement = commentElement.querySelector('.social__text');

  avatarElement.src = comment.avatar;
  avatarElement.alt = comment.name;
  avatarElement.width = AVATAR_SIZE;
  avatarElement.height = AVATAR_SIZE;
  textElement.textContent = comment.message;

  return commentElement;
};

const renderNextComments = () => {
  const nextComments = currentComments.slice(
    shownCommentsCount,
    shownCommentsCount + COMMENTS_PER_PAGE
  );
  const commentsFragment = document.createDocumentFragment();

  nextComments.forEach((comment) => {
    commentsFragment.append(createCommentElement(comment));
  });

  socialCommentsElement.append(commentsFragment);
  shownCommentsCount += nextComments.length;
  shownCommentsCountElement.textContent = shownCommentsCount;
  totalCommentsCountElement.textContent = currentComments.length;
  commentsLoaderElement.classList.toggle('hidden', shownCommentsCount >= currentComments.length);
};

const closeBigPicture = () => {
  setModalVisibility(bigPictureElement, false);

  if (pictureEventsController !== null) {
    pictureEventsController.abort();
    pictureEventsController = null;
  }
};

const onDocumentKeydown = (evt) => {
  if (isEscapeKey(evt)) {
    evt.preventDefault();
    closeBigPicture();
  }
};

const onBigPictureCancelClick = () => {
  closeBigPicture();
};

const onCommentsLoaderClick = () => {
  renderNextComments();
};

const openBigPicture = (photo) => {
  if (pictureEventsController !== null) {
    return;
  }

  bigPictureImageElement.src = photo.url;
  bigPictureImageElement.alt = photo.description;
  likesCountElement.textContent = photo.likes;
  socialCaptionElement.textContent = photo.description;

  currentComments = photo.comments;
  shownCommentsCount = 0;
  socialCommentsElement.replaceChildren();
  socialCommentCountElement.classList.remove('hidden');
  commentsLoaderElement.classList.remove('hidden');
  renderNextComments();

  setModalVisibility(bigPictureElement, true);

  pictureEventsController = new AbortController();
  const eventOptions = { signal: pictureEventsController.signal };

  document.addEventListener('keydown', onDocumentKeydown, eventOptions);
  cancelButtonElement.addEventListener('click', onBigPictureCancelClick, eventOptions);
  commentsLoaderElement.addEventListener('click', onCommentsLoaderClick, eventOptions);
};

export { openBigPicture };
