import { debounce } from './util.js';
import { renderPhotos } from './render-pictures.js';

const RANDOM_PHOTOS_COUNT = 10;
const RANDOM_FILTER_ID = 'filter-random';
const DISCUSSED_FILTER_ID = 'filter-discussed';
const ACTIVE_FILTER_CLASS = 'img-filters__button--active';
const filtersContainerElement = document.querySelector('.img-filters');
const filterButtonElements = filtersContainerElement.querySelectorAll('.img-filters__button');

let currentPhotos = [];

const getDefaultPhotos = (photos) => photos.slice();

const getRandomPhotos = (photos) => {
  const shuffledPhotos = photos.slice();

  for (let index = shuffledPhotos.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [shuffledPhotos[index], shuffledPhotos[randomIndex]] = [
      shuffledPhotos[randomIndex],
      shuffledPhotos[index],
    ];
  }

  return shuffledPhotos.slice(0, RANDOM_PHOTOS_COUNT);
};

const compareByComments = (firstPhoto, secondPhoto) =>
  secondPhoto.comments.length - firstPhoto.comments.length;

const getDiscussedPhotos = (photos) => photos.slice().sort(compareByComments);

const getFilteredPhotos = (filterId) => {
  if (filterId === RANDOM_FILTER_ID) {
    return getRandomPhotos(currentPhotos);
  }

  if (filterId === DISCUSSED_FILTER_ID) {
    return getDiscussedPhotos(currentPhotos);
  }

  return getDefaultPhotos(currentPhotos);
};

const updatePhotos = (filterId) => {
  renderPhotos(getFilteredPhotos(filterId));
};

const debouncedUpdatePhotos = debounce(updatePhotos);

const onFiltersClick = (evt) => {
  const clickedFilterButtonElement = evt.target.closest('.img-filters__button');

  if (!clickedFilterButtonElement) {
    return;
  }

  evt.preventDefault();
  filterButtonElements.forEach((filterButtonElement) => {
    filterButtonElement.classList.remove(ACTIVE_FILTER_CLASS);
  });
  clickedFilterButtonElement.classList.add(ACTIVE_FILTER_CLASS);
  debouncedUpdatePhotos(clickedFilterButtonElement.id);
};

const initFilters = (photos) => {
  currentPhotos = photos.slice();
  filtersContainerElement.classList.remove('img-filters--inactive');
};

filtersContainerElement.addEventListener('click', onFiltersClick);

export { initFilters };
