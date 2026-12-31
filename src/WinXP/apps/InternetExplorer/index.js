import React, { useState, useEffect, useRef } from 'react';
import styled from 'styled-components';

import { WindowDropDowns } from 'components';
import dropDownData from './dropDownData';
import ie from 'assets/windowsIcons/ie-paper.png';
import printer from 'assets/windowsIcons/17(32x32).png';
import go from 'assets/windowsIcons/290.png';
import links from 'assets/windowsIcons/links.png';
import search from 'assets/windowsIcons/299(32x32).png';
import favorite from 'assets/windowsIcons/744(32x32).png';
import back from 'assets/windowsIcons/back.png';
import earth from 'assets/windowsIcons/earth.png';
import edit from 'assets/windowsIcons/edit.png';
import forward from 'assets/windowsIcons/forward.png';
import historyIcon from 'assets/windowsIcons/history.png';
import home from 'assets/windowsIcons/home.png';
import mail from 'assets/windowsIcons/mail.png';
import msn from 'assets/windowsIcons/msn.png';
import refresh from 'assets/windowsIcons/refresh.png';
import stop from 'assets/windowsIcons/stop.png';
import windows from 'assets/windowsIcons/windows.png';
import dropdown from 'assets/windowsIcons/dropdown.png';

const PAGES = {
  luka: {
    key: 'luka',
    file: 'myspace.html',
    url: 'http://www.myspace.com/lukamodric',
    title: 'MySpace - lukamodric',
  },
  sergio: {
    key: 'sergio',
    file: 'sergio.html',
    url: 'http://www.myspace.com/ramos444',
    title: 'MySpace - ramos444',
  },
  spanish_boys_kissing: {
    key: 'spanish_boys_kissing',
    file: 'spanish-boys-kissing.html',
    url: 'http://www.geocities.com/late_night_clips/spanish-boys-kissing.htm',
    title: '404 Not Found — GeoCities',
  },
  vatreni_news: {
    key: 'vatreni_news',
    file: 'vatreni-news.html',
    url: 'http://www.vatreni-news.hr/2003/index.htm',
    title: 'Vatreni News',
  },
};

const RECENT_ADDRESSES = [
  { label: 'http://www.myspace.com/lukamodric', key: 'luka' },
  { label: 'http://www.myspace.com/ramos444', key: 'sergio' },
  {
    label: 'http://www.geocities.com/late_night_clips/spanish-boys-kissing.htm',
    key: 'spanish_boys_kissing',
  },
  { label: 'http://www.vatreni-news.hr/2003/index.htm', key: 'vatreni_news' },
];

const LUKA_AVATAR = 'https://i.postimg.cc/65wNX6Jf/IMG-8397.jpg';

function resolveProfileKey(input) {
  const val = (input || '').trim().toLowerCase();
  if (
    val.includes('sergio') ||
    val.includes('ramos444') ||
    val.includes('sergio.html')
  ) {
    return 'sergio';
  }
  if (
    val.includes('spanish-boys-kissing') ||
    val.includes('spanish boys kissing') ||
    val.includes('late_night_clips')
  ) {
    return 'spanish_boys_kissing';
  }
  if (val.includes('vatreni')) {
    return 'vatreni_news';
  }
  if (
    val.includes('luka') ||
    val.includes('lukamodric') ||
    val.includes('myspace.html') ||
    val === 'home'
  ) {
    return 'luka';
  }
  return null;
}

function InternetExplorer({ onClose }) {
  const iframeRef = useRef(null);
  const addressBarRef = useRef(null);

  const [nav, setNav] = useState({
    history: ['luka'],
    index: 0,
    reloadToken: 0,
  });
  const currentKey = nav.history[nav.index] || 'luka';
  const currentProfile = PAGES[currentKey] || PAGES.luka;

  const [addressInput, setAddressInput] = useState(currentProfile.url);
  const [showAddressMenu, setShowAddressMenu] = useState(false);
  const [statusText, setStatusText] = useState('Done');
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');

  const [commentsByProfile, setCommentsByProfile] = useState(() => {
    try {
      const saved = localStorage.getItem('lkms_ie_comments_v1');
      if (saved) return JSON.parse(saved);
    } catch (_) {}
    return { luka: [], sergio: [] };
  });

  useEffect(() => {
    setAddressInput(currentProfile.url);
  }, [currentProfile.url]);

  useEffect(() => {
    try {
      localStorage.setItem(
        'lkms_ie_comments_v1',
        JSON.stringify(commentsByProfile),
      );
    } catch (_) {}
  }, [commentsByProfile]);

  useEffect(() => {
    if (!showAddressMenu) return;
    function handleOutsideClick(e) {
      if (
        addressBarRef.current &&
        !addressBarRef.current.contains(e.target)
      ) {
        setShowAddressMenu(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [showAddressMenu]);

  function navigateTo(pageKey) {
    const target = PAGES[pageKey] ? pageKey : 'luka';
    setShowAddressMenu(false);
    setStatusText(`Opening ${PAGES[target].url}...`);
    setNav(prev => {
      const current = prev.history[prev.index];
      if (current === target) {
        return { ...prev, reloadToken: prev.reloadToken + 1 };
      }
      const nextHistory = prev.history.slice(0, prev.index + 1);
      nextHistory.push(target);
      return {
        history: nextHistory,
        index: nextHistory.length - 1,
        reloadToken: prev.reloadToken + 1,
      };
    });
  }

  useEffect(() => {
    function handleMessage(event) {
      const data = event.data;
      if (!data || typeof data !== 'object') return;
      if (data.type === 'OPEN_PROFILE' && data.profile) {
        const key = resolveProfileKey(data.profile);
        if (key) navigateTo(key);
      }
    }
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const canGoBack = nav.index > 0;
  const canGoForward = nav.index < nav.history.length - 1;

  function goBack() {
    if (!canGoBack) return;
    setShowAddressMenu(false);
    setNav(prev => ({ ...prev, index: prev.index - 1 }));
  }

  function goForward() {
    if (!canGoForward) return;
    setShowAddressMenu(false);
    setNav(prev => ({ ...prev, index: prev.index + 1 }));
  }

  function goHome() {
    navigateTo('luka');
  }

  function onRefresh() {
    setStatusText('Refreshing...');
    setNav(prev => ({ ...prev, reloadToken: prev.reloadToken + 1 }));
  }

  function onSubmitAddress(e) {
    if (e) e.preventDefault();
    setShowAddressMenu(false);
    const matched = resolveProfileKey(addressInput);
    if (matched) {
      navigateTo(matched);
    } else {
      setAddressInput(currentProfile.url);
      setStatusText('Profile not found in archive');
    }
  }

  function onClickOptionItem(item) {
    const label = typeof item === 'string' ? item : item && item.text;
    switch (label) {
      case 'Close':
        onClose();
        break;
      case 'Home Page':
        goHome();
        break;
      case 'Back':
        goBack();
        break;
      case 'Spanish boys kissing':
        navigateTo('spanish_boys_kissing');
        break;
      case 'Vatreni News':
        navigateTo('vatreni_news');
        break;
      default:
    }
  }

  function handleAddComment(e) {
    e.preventDefault();
    const trimmed = commentText.trim();
    if (!trimmed) return;
    const entry = {
      id: Date.now(),
      author: 'lukamodric',
      avatar: LUKA_AVATAR,
      text: trimmed,
      date: new Date().toLocaleString([], {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
    setCommentsByProfile(prev => ({
      ...prev,
      [currentKey]: [entry, ...(prev[currentKey] || [])],
    }));
    setCommentText('');
  }

  function handleClearComments() {
    setCommentsByProfile(prev => ({
      ...prev,
      [currentKey]: [],
    }));
  }

  const activeComments = commentsByProfile[currentKey] || [];
  const iframeSrc = `${process.env.PUBLIC_URL}/${currentProfile.file}?v=${nav.reloadToken}`;

  return (
    <Div>
      <section className="ie__toolbar">
        <div className="ie__options">
          <WindowDropDowns
            items={dropDownData}
            onClickItem={onClickOptionItem}
            height={21}
          />
        </div>
        <img className="ie__windows-logo" src={windows} alt="windows" />
      </section>
      <section className="ie__function_bar">
        <div
          onClick={goBack}
          className={`ie__function_bar__button${canGoBack ? '' : '--disable'}`}
        >
          <img className="ie__function_bar__icon" src={back} alt="" />
          <span className="ie__function_bar__text">Back</span>
          <div className="ie__function_bar__arrow" />
        </div>
        <div
          onClick={goForward}
          className={`ie__function_bar__button${
            canGoForward ? '' : '--disable'
          }`}
        >
          <img className="ie__function_bar__icon" src={forward} alt="" />
          <div className="ie__function_bar__arrow" />
        </div>
        <div
          className="ie__function_bar__button"
          onClick={() => setStatusText('Stopped')}
        >
          <img className="ie__function_bar__icon--margin-1" src={stop} alt="" />
        </div>
        <div className="ie__function_bar__button" onClick={onRefresh}>
          <img
            className="ie__function_bar__icon--margin-1"
            src={refresh}
            alt=""
          />
        </div>
        <div className="ie__function_bar__button" onClick={goHome}>
          <img className="ie__function_bar__icon--margin-1" src={home} alt="" />
        </div>
        <div className="ie__function_bar__separate" />
        <div
          className="ie__function_bar__button"
          onClick={() => navigateTo('luka')}
          title="Luka's MySpace"
        >
          <img
            className="ie__function_bar__icon--normalize"
            src={search}
            alt=""
          />
          <span className="ie__function_bar__text">lukamodric</span>
        </div>
        <div
          className="ie__function_bar__button"
          onClick={() => navigateTo('sergio')}
          title="Sergio's MySpace"
        >
          <img
            className="ie__function_bar__icon--normalize"
            src={favorite}
            alt=""
          />
          <span className="ie__function_bar__text">ramos444</span>
        </div>
        <div
          className="ie__function_bar__button"
          onClick={() => setShowComments(prev => !prev)}
          title="Toggle Comments Drawer"
        >
          <img className="ie__function_bar__icon" src={historyIcon} alt="" />
        </div>
        <div className="ie__function_bar__separate" />
        <div className="ie__function_bar__button">
          <img className="ie__function_bar__icon--margin-1" src={mail} alt="" />
          <div className="ie__function_bar__arrow--margin-11" />
        </div>
        <div className="ie__function_bar__button">
          <img
            className="ie__function_bar__icon--margin12"
            src={printer}
            alt=""
          />
        </div>
        <div className="ie__function_bar__button--disable">
          <img className="ie__function_bar__icon" src={edit} alt="" />
        </div>
        <div className="ie__function_bar__button">
          <img className="ie__function_bar__icon--margin12" src={msn} alt="" />
        </div>
      </section>
      <form
        ref={addressBarRef}
        className="ie__address_bar"
        onSubmit={onSubmitAddress}
      >
        <div className="ie__address_bar__title">Address</div>
        <div className="ie__address_bar__content">
          <img src={ie} alt="ie" className="ie__address_bar__content__img" />
          <input
            type="text"
            className="ie__address_bar__input"
            value={addressInput}
            onChange={e => setAddressInput(e.target.value)}
            onFocus={() => setShowAddressMenu(true)}
            aria-label="Address"
          />
          <img
            src={dropdown}
            alt="dropdown"
            className="ie__address_bar__content__img"
            onClick={() => setShowAddressMenu(prev => !prev)}
            style={{ cursor: 'pointer' }}
          />
        </div>
        <button type="submit" className="ie__address_bar__go">
          <img className="ie__address_bar__go__img" src={go} alt="go" />
          <span className="ie__address_bar__go__text">Go</span>
        </button>
        <div className="ie__address_bar__separate" />
        <div
          className="ie__address_bar__links"
          onClick={() => navigateTo(currentKey === 'luka' ? 'sergio' : 'luka')}
          style={{ cursor: 'pointer' }}
        >
          <span className="ie__address_bar__links__text">
            {currentKey === 'luka' ? 'ramos444' : 'lukamodric'}
          </span>
          <img
            className="ie__address_bar__links__img"
            src={links}
            alt="links"
          />
        </div>
        {showAddressMenu && (
          <div className="ie__address_dropdown">
            {RECENT_ADDRESSES.map(item => (
              <button
                key={item.key}
                type="button"
                className="ie__address_dropdown__item"
                onClick={() => {
                  setAddressInput(item.label);
                  navigateTo(item.key);
                }}
              >
                <img src={ie} alt="" />
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        )}
      </form>
      <div className="ie__content">
        <div className="ie__content__inner">
          <iframe
            ref={iframeRef}
            src={iframeSrc}
            title={currentProfile.title}
            onLoad={() => setStatusText('Done')}
            style={{ width: '100%', height: '100%', border: 'none' }}
          />
        </div>
        {showComments && (
          <aside className="ie__comments_drawer">
            <div className="ie__comments_drawer__header">
              <span>
                Comments on <strong>{currentKey === 'luka' ? 'lukamodric' : 'ramos444'}</strong> (posting as <strong>lukamodric</strong>)
              </span>
              <div>
                {activeComments.length > 0 && (
                  <button
                    type="button"
                    className="ie__comments_drawer__mini"
                    onClick={handleClearComments}
                  >
                    Clear
                  </button>
                )}
                <button
                  type="button"
                  className="ie__comments_drawer__mini"
                  onClick={() => setShowComments(false)}
                >
                  Hide
                </button>
              </div>
            </div>
            <form className="ie__comments_drawer__form" onSubmit={handleAddComment}>
              <img
                src={LUKA_AVATAR}
                alt="lukamodric"
                className="ie__comments_drawer__avatar"
              />
              <input
                type="text"
                value={commentText}
                onChange={e => setCommentText(e.target.value)}
                placeholder={
                  currentKey === 'sergio'
                    ? 'Leave a comment on Sergio’s page as lukamodric...'
                    : 'Leave a note on your own page...'
                }
                className="ie__comments_drawer__input"
              />
              <button type="submit" className="ie__comments_drawer__btn">
                Post Comment
              </button>
            </form>
            {activeComments.length > 0 && (
              <ul className="ie__comments_drawer__list">
                {activeComments.map(c => (
                  <li key={c.id} className="ie__comments_drawer__item">
                    <img src={c.avatar} alt={c.author} />
                    <div>
                      <div className="ie__comments_drawer__meta">
                        <strong>{c.author}</strong> · <span>{c.date}</span>
                      </div>
                      <div className="ie__comments_drawer__body">{c.text}</div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </aside>
        )}
      </div>
      <footer className="ie__footer">
        <div className="ie__footer__status">
          <img className="ie__footer__status__img" src={ie} alt="" />
          <span className="ie__footer__status__text">{statusText}</span>
        </div>
        <div className="ie__footer__block" />
        <div className="ie__footer__block" />
        <div className="ie__footer__block" />
        <div className="ie__footer__block" />
        <div className="ie__footer__right">
          <img className="ie__footer__right__img" src={earth} alt="" />
          <span className="ie__footer__right__text">Internet</span>
          <div className="ie__footer__right__dots" />
        </div>
      </footer>
    </Div>
  );
}

const Div = styled.div`
  height: 100%;
  width: 100%;
  position: absolute;
  display: flex;
  overflow: hidden;
  flex-direction: column;
  background: linear-gradient(to right, #edede5 0%, #ede8cd 100%);

  .ie__toolbar {
    position: relative;
    display: flex;
    align-items: center;
    line-height: 100%;
    height: 24px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.7);
    flex-shrink: 0;
  }
  .ie__options {
    height: 23px;
    border-bottom: 1px solid rgba(0, 0, 0, 0.15);
    border-right: 1px solid rgba(0, 0, 0, 0.15);
    padding-left: 2px;
    flex: 1;
  }
  .ie__windows-logo {
    height: 100%;
    border-left: 1px solid white;
    border-bottom: 1px solid rgba(0, 0, 0, 0.1);
  }
  .ie__function_bar {
    height: 36px;
    display: flex;
    align-items: center;
    font-size: 11px;
    padding: 1px 3px 0;
    border-bottom: 1px solid rgba(0, 0, 0, 0.1);
    flex-shrink: 0;
  }
  .ie__function_bar__button {
    display: flex;
    height: 100%;
    align-items: center;
    border: 1px solid rgba(0, 0, 0, 0);
    border-radius: 3px;
    cursor: pointer;
    &:hover {
      border: 1px solid rgba(0, 0, 0, 0.1);
      box-shadow: inset 0 -1px 1px rgba(0, 0, 0, 0.1);
    }
    &:hover:active {
      border: 1px solid rgb(185, 185, 185);
      background-color: #dedede;
      box-shadow: inset 0 -1px 1px rgba(255, 255, 255, 0.7);
      color: rgba(255, 255, 255, 0.7);
      & > * {
        transform: translate(1px, 1px);
      }
    }
  }
  .ie__function_bar__button--disable {
    filter: grayscale(1);
    opacity: 0.7;
    display: flex;
    height: 100%;
    align-items: center;
    border: 1px solid rgba(0, 0, 0, 0);
  }
  .ie__function_bar__text {
    margin-right: 4px;
  }
  .ie__function_bar__icon {
    height: 30px;
    width: 30px;
    &--normalize {
      height: 22px;
      width: 22px;
      margin: 0 4px 0 1px;
    }
    &--margin12 {
      height: 22px;
      width: 22px;
      margin: 0 1px 0 2px;
    }
    &--margin-1 {
      margin: 0 -1px;
      height: 30px;
      width: 30px;
    }
  }
  .ie__function_bar__separate {
    height: 90%;
    width: 1px;
    background-color: rgba(0, 0, 0, 0.2);
    margin: 0 2px;
  }
  .ie__function_bar__arrow {
    height: 100%;
    display: flex;
    align-items: center;
    margin: 0 4px;
    &:before {
      content: '';
      display: block;
      border-width: 3px 3px 0;
      border-color: #000 transparent;
      border-style: solid;
    }
  }
  .ie__function_bar__arrow--margin-11 {
    height: 100%;
    display: flex;
    align-items: center;
    margin: 0 1px 0 -1px;
    &:before {
      content: '';
      display: block;
      border-width: 3px 3px 0;
      border-color: #000 transparent;
      border-style: solid;
    }
  }
  .ie__address_bar {
    position: relative;
    border-top: 1px solid rgba(255, 255, 255, 0.7);
    height: 22px;
    font-size: 11px;
    display: flex;
    align-items: center;
    padding: 0 2px 2px;
    box-shadow: inset 0 -2px 3px -1px #2d2d2d;
    flex-shrink: 0;
  }
  .ie__address_bar__title {
    line-height: 100%;
    color: rgba(0, 0, 0, 0.5);
    padding: 5px;
  }
  .ie__address_bar__content {
    border: rgba(122, 122, 255, 0.6) 1px solid;
    height: 100%;
    display: flex;
    flex: 1;
    align-items: center;
    background-color: white;
    position: relative;
    &__img {
      width: 14px;
      height: 14px;
      margin-left: 2px;
    }
    &__img:last-child {
      width: 15px;
      height: 15px;
      right: 1px;
      position: absolute;
    }
    &__img:last-child:hover {
      filter: brightness(1.1);
    }
  }
  .ie__address_bar__input {
    border: none;
    outline: none;
    font-size: 11px;
    font-family: inherit;
    flex: 1;
    height: 100%;
    padding: 0 20px 0 4px;
    background: transparent;
  }
  .ie__address_bar__go {
    display: flex;
    align-items: center;
    padding: 0 12px 0 5px;
    height: 100%;
    background: transparent;
    border: none;
    font-size: 11px;
    cursor: pointer;
    &__img {
      height: 95%;
      border: 1px solid rgba(255, 255, 255, 0.2);
      margin-right: 3px;
    }
  }
  .ie__address_bar__links {
    display: flex;
    align-items: center;
    padding: 0 18px 0 5px;
    height: 100%;
    position: relative;
    &__img {
      position: absolute;
      right: 2px;
      top: 3px;
      height: 5px;
      width: 8px;
    }
    &__text {
      color: #00136b;
      text-decoration: underline;
    }
  }
  .ie__address_bar__separate {
    height: 100%;
    width: 1px;
    background-color: rgba(0, 0, 0, 0.1);
    box-shadow: 1px 0 rgba(255, 255, 255, 0.7);
  }
  .ie__address_dropdown {
    position: absolute;
    top: 22px;
    left: 52px;
    right: 115px;
    z-index: 30;
    background: #fff;
    border: 1px solid #7f9db9;
    box-shadow: 2px 2px 0 rgba(0, 0, 0, 0.2);
    display: flex;
    flex-direction: column;
  }
  .ie__address_dropdown__item {
    display: flex;
    align-items: center;
    gap: 6px;
    border: none;
    background: transparent;
    padding: 4px 6px;
    font-size: 11px;
    text-align: left;
    cursor: pointer;
    color: #000;
    img {
      width: 13px;
      height: 13px;
      flex-shrink: 0;
    }
    span {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    &:hover {
      background: #316ac5;
      color: #fff;
    }
  }
  .ie__content {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    padding-left: 1px;
    border-left: 1px solid #6f6f6f;
    background-color: #f1f1f1;
    position: relative;
  }
  .ie__content__inner {
    flex: 1;
    min-height: 0;
    width: 100%;
  }
  .ie__comments_drawer {
    flex-shrink: 0;
    background: #f5f5f5;
    border-top: 2px solid #3a6ea5;
    padding: 6px 10px;
    font-size: 11px;
    max-height: 185px;
    overflow-y: auto;
  }
  .ie__comments_drawer__header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 5px;
    color: #003399;
    gap: 8px;
  }
  .ie__comments_drawer__mini {
    font-size: 10px;
    padding: 1px 6px;
    margin-left: 4px;
    cursor: pointer;
  }
  .ie__comments_drawer__form {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .ie__comments_drawer__avatar {
    width: 24px;
    height: 24px;
    object-fit: cover;
    border: 1px solid #666;
    flex-shrink: 0;
  }
  .ie__comments_drawer__input {
    flex: 1;
    height: 22px;
    font-size: 11px;
    padding: 0 6px;
    border: 1px solid #7f9db9;
    background: #fff;
  }
  .ie__comments_drawer__btn {
    height: 22px;
    font-size: 11px;
    padding: 0 8px;
    cursor: pointer;
    background: #ece9d8;
    border: 1px solid #7f9db9;
  }
  .ie__comments_drawer__list {
    list-style: none;
    margin: 6px 0 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 5px;
  }
  .ie__comments_drawer__item {
    display: flex;
    gap: 6px;
    background: #fff;
    border: 1px solid #d4d0c8;
    padding: 4px 6px;
    img {
      width: 24px;
      height: 24px;
      object-fit: cover;
      flex-shrink: 0;
    }
  }
  .ie__comments_drawer__meta {
    font-size: 10px;
    color: #555;
  }
  .ie__comments_drawer__body {
    color: #111;
    word-break: break-word;
  }
  .ie__footer {
    height: 20px;
    border-top: 1px solid transparent;
    box-shadow: inset 0 1px 3px rgba(50, 50, 50, 0.8);
    background-color: rgb(236, 233, 216);
    display: flex;
    align-items: center;
    padding-top: 2px;
    flex-shrink: 0;
  }
  .ie__footer__status {
    flex: 1;
    height: 100%;
    display: flex;
    align-items: center;
    padding-left: 2px;
    &__text {
      font-size: 11px;
    }
    &__img {
      height: 14px;
      width: 14px;
      margin-right: 3px;
    }
  }
  .ie__footer__block {
    height: 85%;
    width: 22px;
    border-left: 1px solid rgba(0, 0, 0, 0.15);
    box-shadow: inset 1px 0 rgba(255, 255, 255, 0.7);
  }
  .ie__footer__right {
    display: flex;
    align-items: center;
    width: 150px;
    height: 80%;
    border-left: 1px solid rgba(0, 0, 0, 0.11);
    box-shadow: inset 1px 0 rgba(255, 255, 255, 0.7);
    padding-left: 5px;
    position: relative;
    &__text {
      font-size: 11px;
    }
    &__img {
      height: 14px;
      width: 14px;
      margin-right: 3px;
    }
    &__dots {
      position: absolute;
      right: 11px;
      bottom: -1px;
      width: 2px;
      height: 2px;
      box-shadow: 2px 0px rgba(0, 0, 0, 0.25), 5.5px 0px rgba(0, 0, 0, 0.25),
        9px 0px rgba(0, 0, 0, 0.25), 5.5px -3.5px rgba(0, 0, 0, 0.25),
        9px -3.5px rgba(0, 0, 0, 0.25), 9px -7px rgba(0, 0, 0, 0.25),
        3px 1px rgba(255, 255, 255, 1), 6.5px 1px rgba(255, 255, 255, 1),
        10px 1px rgba(255, 255, 255, 1), 10px -2.5px rgba(255, 255, 255, 1),
        10px -6px rgba(255, 255, 255, 1);
    }
  }
`;

export default InternetExplorer;
