const slider = (function () {
    const state = {
        duration: 2000,
        numberOfSlides: 0,
        mode: 'play',
        elements: {
            container: null,
            list: null,
            items: null,
            points: {
                container: null,
                items: null,
            },
            buttons: {
                previous: null,
                next: null,
                play: null,
            }
        },
        currentIndex: 0,
        increaseIndex() {
            return ++this.currentIndex;
        },
        decreaseIndex() {
            return --this.currentIndex;
        },
        setIndex(index) {
            this.currentIndex = index;
            return this.currentIndex;
        },
        getIndex() {
            return this.currentIndex;
        },
        setElements({ container, items }) {
            this.elements.container = document.querySelector(container)
            this.elements.items = document.querySelectorAll(items)
        },
        setNumberOfSlides() {
            this.numberOfSlides = this.elements.items.length;
        },
        initElements(elements) {
            this.elements.list = document.querySelector('.slider__list')
            this.elements.points.container = document.querySelector('.slider__controls-points')
            this.elements.buttons.previous = document.querySelector('.slider__controls-previous')
            this.elements.buttons.next = document.querySelector('.slider__controls-next')
            this.elements.buttons.play = document.querySelector('.slider__controls-state')

            state.setElements(elements);
            state.setNumberOfSlides();
            state.generatePoints();
        },
        toggleMode() {
            this.mode = this.mode === 'play' ? 'pause' : 'play'
            return this.mode
        },
        setDuration(duration) {
            this.duration = duration;
        },
        generatePoints() {
            const points = new Array(this.numberOfSlides).fill(0).reduce((template, _, index) => {
                return `${template}<span data-index="${index}"></span>`
            }, '')
            this.elements.points.container.innerHTML = points
            this.elements.points.items = this.elements.points.container.children
        },
    }


    const getStep = (index) => ((index % state.numberOfSlides) + state.numberOfSlides) % state.numberOfSlides;
    const previousStep = () => getStep(state.decreaseIndex());
    const nextStep = () => getStep(state.increaseIndex());
    const moveTo = (index) => getStep(state.setIndex(index));
    const getCurrentStep = () => getStep(state.getIndex());



    const events = (function () {
        let previousFn = null;
        let nextFn = null;
        let playFn = null;
        let clickOnPoint = null;
        let keyDown = null;
        let mouseDown = null;
        let mouseUp = null;
        let autoSwipe = null;

        const click = {
            onPrevious(recievedFn) {
                previousFn = recievedFn
                state.elements.buttons.previous.addEventListener('click', recievedFn)
            },
            onNext(recievedFn) {
                nextFn = recievedFn
                state.elements.buttons.next.addEventListener('click', recievedFn)
            },
            onPoint(recievedFn) {
                clickOnPoint = (event) => {
                    event.target.closest('span') && recievedFn(event.target.dataset.index)
                };

                state.elements.container.addEventListener('click', clickOnPoint)
            },
            onPlay(recievedFn) {
                playFn = recievedFn
                state.elements.buttons.play.addEventListener('click', recievedFn)
            }
        }

        const key = (press) => {
            keyDown = (event) => {
                if (event.key === "ArrowLeft") {
                    event.preventDefault();
                    press.pressLeft();
                } else if (event.key === "ArrowRight") {
                    event.preventDefault();
                    press.pressRight();
                }
            };

            document.addEventListener('keydown', keyDown);
        };

        const swipe = (swipes) => {
            let startX = 0;
            const getX = (event) => event.offsetX || event.changedTouches?.[0].pageX;

            mouseDown = (event) => {
                event.preventDefault();
                startX = getX(event);
            }

            mouseUp = (event) => {
                event.preventDefault();
                if (getX(event) < startX) {
                    swipes.swipeLeft();
                } else {
                    swipes.swipeRight();
                }

                startX = 0;
            }

            state.elements.list.addEventListener('mousedown', mouseDown);
            state.elements.list.addEventListener('mouseup', mouseUp);
            state.elements.list.addEventListener('touchstart', mouseDown);
            state.elements.list.addEventListener('touchend', mouseUp);
        }

        const interval = {
            startInterval(recievedFn, duration) {
                autoSwipe = setInterval(recievedFn, duration);
            },
            stopInterval() {
                clearInterval(autoSwipe);
            },
        }

        return {
            init() {
                return {
                    click: click,
                    key: key,
                    swipe: swipe,
                    interval: interval,
                }
            },
            destroy() {
                state.elements.buttons.previous.removeEventListener('click', recievedFn);
                state.elements.buttons.next.removeEventListener('click', recievedFn);
                state.elements.buttons.play.removeEventListener('click', recievedFn);
                state.elements.container.removeEventListener('click', clickOnPoint);
                state.elements.list.items.removeEventListener('keydown', keyDown);
                state.elements.list.removeEventListener('mousedown', mouseDown);
                state.elements.list.removeEventListener('mouseup', mouseUp);
                state.elements.list.removeEventListener('touchstart', mouseDown);
                state.elements.list.removeEventListener('touchend', mouseUp);

                interval.startInterval();

                previousFn = null;
                nextFn = null;
                playFn = null;
                clickOnPoint = null;
                keyDown = null;
                mouseDown = null;
                mouseUp = null;
                autoSwipe = null;
            }
        }
    })();

    const render = (changeIndex = () => { }) => {
        const previousIndex = getCurrentStep();
        changeIndex();
        const currentIndex = getCurrentStep();
        renderSlide({ previousIndex, currentIndex });
        renderPoints({ previousIndex, currentIndex });
    }

    const renderSlide = ({ previousIndex, currentIndex }) => {
        state.elements.items[previousIndex].classList.remove('slider__list-item--active');
        state.elements.items[currentIndex].classList.add('slider__list-item--active')
    };
    const renderPoints = ({ previousIndex, currentIndex }) => {
        state.elements.points.items[previousIndex].classList.remove('point-active');
        state.elements.points.items[currentIndex].classList.add('point-active');
    };
    const renderPlay = (mode) => {
        const icon = state.elements.buttons.play.children[0];
        icon.classList.remove('fa-circle-play', 'fa-circle-pause');

        if (mode === 'play') {
            icon.classList.add('fa-circle-pause');
        } else {
            icon.classList.add('fa-circle-play');
        }
    };

    const init = (elements, options) => {
        state.initElements(elements)
        state.setDuration(options.duration)

        state.elements.items[0].classList.add('slider__list-item--active');
        render();
        renderPlay(state.mode);

        const eventsInit = events.init();

        eventsInit.click.onNext(() => render(nextStep));
        eventsInit.click.onPrevious(() => render(previousStep));
        eventsInit.click.onPoint((index) => render(() => moveTo(index)));

        eventsInit.key({
            pressLeft: () => {render(previousStep)},
            pressRight: () => {render(nextStep)},
        })

        eventsInit.swipe({
            swipeLeft: () => { render(previousStep) },
            swipeRight: () => { render(nextStep) },
        })

        eventsInit.click.onPlay(() => {
            const mode = state.toggleMode();
            renderPlay(mode);
            if (mode === 'pause') {
                eventsInit.interval.stopInterval();
            } else {
                eventsInit.interval.startInterval(() => render(nextStep), options.duration);
            }
        });

        eventsInit.interval.startInterval(() => { render(nextStep) }, options.duration);
    }

    return {
        init,
        destroy() {
            events.destroy();
        },
    };
})();
