<script lang="ts">
  /* ----------------------------------------------------
     ★ スマホ誤操作防止（ズーム・スクロール・リロード防止）
     ---------------------------------------------------- */
  let lastTap = 0;
  const preventDoubleTapZoom = (e: TouchEvent) => {
    const now = Date.now();
    if (now - lastTap < 300) {
      e.preventDefault();
    }
    lastTap = now;
  };

  const preventPinchZoom = (e: TouchEvent) => {
    if (e.touches.length > 1) {
      e.preventDefault();
    }
  };

  let lastTouchY = 0;
  const preventPullToRefresh = (e: TouchEvent) => {
    const touchY = e.touches[0].clientY;
    const scrollY = window.scrollY;

    if (scrollY === 0 && touchY > lastTouchY) {
      e.preventDefault();
    }
    lastTouchY = touchY;
  };

  import { onMount } from 'svelte';
  onMount(() => {
    window.addEventListener("touchend", preventDoubleTapZoom, { passive: false });
    window.addEventListener("touchmove", preventPinchZoom, { passive: false });
    window.addEventListener("touchmove", preventPullToRefresh, { passive: false });
  });

  /* ----------------------------------------------------
     ★ ここから元の resultnext ロジック
     ---------------------------------------------------- */

  import bgImage from '../play/bgImage.png';
  import { goto } from '$app/navigation';
  import { getManagementOrder, getNextManagementNumber, type StudentIdParity } from '$lib/management';

  let logString = $state('');
  let surveyUrl = $state("");
  let managementNumber = $state(1);
  let nextManagementNumber = $state<number | null>(null);
  let managementOrder = $state<number[]>([1, 2, 3, 4]);

  $effect(() => {
    if (typeof localStorage === "undefined") return;

    const saved = localStorage.getItem("moveLogs");
    const first = localStorage.getItem("firstPlayer");

    const myColor = first === "me" ? "B" : "W";

    if (saved) {
      const parsed = JSON.parse(saved);
      const colLetter = ["A","B","C","D","E","F"];

      const moves = parsed
      .map((l: any) => {
        const move = `${colLetter[l.x]}${l.y + 1}`;

        return l.thinkTime !== undefined
          ? `${move}(${l.thinkTime})`
          : move;
      })
      .join("");

      logString = `${myColor}|${moves}`;
    } else {
      logString = "";
    }

    const num = Number(localStorage.getItem("managementNumber") ?? 1);
    managementNumber = num;
    const parity = (localStorage.getItem('studentIdParity') ?? 'odd') as StudentIdParity;
    nextManagementNumber = getNextManagementNumber(num, parity);
    managementOrder = getManagementOrder(parity);
    const surveyUrls = {
      1: "https://forms.gle/YY4zuhLwYxvbXRxL9",
      2: "https://forms.gle/D7CmV4cqhbVnn8KK9",
      3: "https://forms.gle/9ot7VJm7vddAtU7m8",
      4: "https://forms.gle/pwbvQZoRheK7L33WA"
    };
    surveyUrl = surveyUrls[num];
  });

  function continueToNextMatch() {
    if (nextManagementNumber === null) {
      goto('/home');
      return;
    }

    localStorage.setItem('managementNumber', String(nextManagementNumber));
    goto('/matching');
  }
</script>

<div class="resultnext-page">
  <img src={bgImage} alt="" class="background-image" />

  <div class="resultnext">

    <h2>対戦ログ</h2>
    <p>コピーしてアンケートに貼り付けてください</p>

    <div class="log-box" onclick={(e) => {
      const range = document.createRange();
      range.selectNodeContents(e.currentTarget);
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
    }}>
      {logString}
    </div>

    <a href={surveyUrl} class="survey-link" target="_blank" rel="noopener noreferrer">
      アンケートに回答する
    </a>

    <div class="progress" aria-label="対戦の進行状況">
      <span>対戦の進行状況</span>
      <div class="steps">
        {#each managementOrder as number, index (number)}
          <div class="step" class:current={number === managementNumber} class:done={index < managementOrder.indexOf(managementNumber)}>
            <span>{number}</span>
            {#if index < managementOrder.length - 1}<i aria-hidden="true">→</i>{/if}
          </div>
        {/each}
      </div>
      <small>現在：管理番号 {managementNumber}</small>
    </div>

    <h4>アンケートを終えたら下のボタンから<br>{nextManagementNumber === null ? 'ホームに戻ってください' : '次の対戦へ進んでください'}</h4>

    <button class="home-button" onclick={continueToNextMatch}>
      {nextManagementNumber === null ? 'ホームに戻る' : `次の対戦へ（管理番号 ${nextManagementNumber}）`}
    </button>

  </div>
</div>

<style>
  /* ★ スマホ誤操作防止 */
  html, body {
    overflow-x: hidden;
    min-height: 100%;
    -webkit-user-select: none;
    user-select: none;
  }

  .resultnext-page {
    width: 100vw;
    min-height: 100svh;
    background: #000;
    position: relative;
    overflow-x: hidden;
    overflow-y: auto;
    color: #fff;
  }

  .background-image {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: contain;
    pointer-events: none;
    z-index: 0;
  }

  /* ★ 全端末で中央固定＋流動的な横幅 */
  .resultnext {
    position: relative;
    width: clamp(280px, 90vw, 700px); /* iPhone→280〜420px / iPad→600〜700px */
    margin: 0 auto;
    padding: clamp(24px, 6vh, 52px) clamp(16px, 4vw, 32px);

    text-align: center;
    z-index: 1;
  }

  /* ★ タイトル */
  h2 {
    font-size: clamp(22px, 5vw, 48px);
    margin-top: clamp(40px, 10svh, 120px);
    margin-bottom: clamp(8px, 2vw, 20px);
  }

  /* ★ 説明文 */
  p {
    font-size: clamp(14px, 3vw, 28px);
    margin-bottom: clamp(10px, 2vw, 20px);
  }

  h4 {
    font-size: clamp(14px, 3vw, 28px);
    margin-top: clamp(20px, 5svh, 40px);
    margin-bottom: clamp(10px, 2vw, 20px);
  }

  .progress {
    margin-top: clamp(18px, 4svh, 32px);
    padding: 14px 16px;
    color: #ddd;
    background: rgba(255,255,255,0.08);
    border: 1px solid rgba(255,255,255,0.16);
    border-radius: 12px;
  }

  .progress > span, .progress small { display: block; font-size: clamp(11px, 2.4vw, 16px); }
  .progress small { margin-top: 9px; color: #bbb; }
  .steps { display: flex; align-items: center; justify-content: center; gap: 8px; margin-top: 10px; }
  .step { display: flex; align-items: center; gap: 8px; color: #888; }
  .step span { width: clamp(25px, 6vw, 34px); height: clamp(25px, 6vw, 34px); display: grid; place-items: center; border: 1px solid #777; border-radius: 50%; font-size: clamp(12px, 2.6vw, 17px); }
  .step.current span { color: #111; background: #e8cb79; border-color: #e8cb79; box-shadow: 0 0 12px #e8cb7966; }
  .step.done span { color: #111; background: #8ec4a1; border-color: #8ec4a1; }
  .step i { color: #777; font-size: 12px; font-style: normal; }

  /* ★ ログボックス（縦幅・フォント流動化） */
  .log-box {
    margin-top: clamp(10px, 2vw, 20px);
    padding: clamp(12px, 3vw, 20px);
    background: rgba(255,255,255,0.1);
    border: 1px solid rgba(255,255,255,0.3);
    border-radius: 8px;
    font-size: clamp(12px, 3vw, 26px);
    word-break: break-all;
    cursor: pointer;
    user-select: text;
  }

  /* ★ アンケートリンク */
  .survey-link {
    display: block;
    margin-top: clamp(20px, 4vw, 32px);
    padding: clamp(12px, 3vw, 20px);
    background: #4af;
    color: #000;
    text-align: center;
    border-radius: 10px;
    text-decoration: none;
    font-size: clamp(16px, 4vw, 32px);
  }

  /* ★ ホームボタン */
  .home-button {
    display: block;
    margin-top: clamp(20px, 4vw, 32px);
    padding: clamp(12px, 3vw, 20px);
    background: #aaa;
    color: #000;
    text-align: center;
    border-radius: 10px;
    text-decoration: none;
    font-size: clamp(16px, 4vw, 32px);
    width: 100%;
    border: 0;
    cursor: pointer;
  }
</style>
