import { openBigPicture } from './big-picture.js';

const picturesContainerElement = document.querySelector('.pictures');
const pictureTemplateElement = document.querySelector('#picture').content.querySelector('.picture');
const pictureElements = new Map();

const createPictureElement = (photo) => {
  const pictureElement = pictureTemplateElement.cloneNode(true);
  const imageElement = pictureElement.querySelector('.picture__img');
  const likesElement = pictureElement.querySelector('.picture__likes');
  const commentsElement = pictureElement.querySelector('.picture__comments');

  pictureElement.dataset.id = photo.id;
  imageElement.src = photo.url;
  imageElement.alt = photo.description;
  likesElement.textContent = photo.likes;
  commentsElement.textContent = photo.comments.length;

  const onPictureClick = (evt) => {
    evt.preventDefault();
    openBigPicture(photo);
  };

  pictureElement.addEventListener('click', onPictureClick);

  return pictureElement;
};

const removePhotos = () => {
  const renderedPictureElements = picturesContainerElement.querySelectorAll('.picture');
  renderedPictureElements.forEach((pictureElement) => pictureElement.remove());
};

const renderPhotos = (photos) => {
  removePhotos();

  const picturesFragment = document.createDocumentFragment();

  photos.forEach((photo) => {
    let pictureElement = pictureElements.get(photo.id);

    if (!pictureElement) {
      pictureElement = createPictureElement(photo);
      pictureElements.set(photo.id, pictureElement);
    }

    picturesFragment.append(pictureElement);
  });

  picturesContainerElement.append(picturesFragment);
};

export { renderPhotos };
