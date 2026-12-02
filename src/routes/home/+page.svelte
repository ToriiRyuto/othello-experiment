<script lang="ts">
	import { goto } from '$app/navigation';
	import { getManagementOrder, getStudentIdParity } from '$lib/management';

	let studentId = $state('');
	let errorMessage = $state('');

	function startMatching(event: SubmitEvent) {
		event.preventDefault();
		const normalizedId = studentId.trim();

		if (!/^[a-zA-Z0-9]+$/.test(normalizedId)) {
			errorMessage = '参加者ID（学籍番号）は英数字で入力してください。';
			return;
		}

		const parity = getStudentIdParity(normalizedId);
		if (!parity) {
			errorMessage = '参加者ID（学籍番号）には数字を1文字以上含めてください。';
			return;
		}

		localStorage.setItem('studentId', normalizedId);
		localStorage.setItem('studentIdParity', parity);
		localStorage.setItem('managementOrder', JSON.stringify(getManagementOrder(parity)));
		localStorage.setItem('managementNumber', '1');
		goto('/matching');
	}
</script>

<svelte:head>
	<title>オセロAI対戦 | はじめる</title>
	<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
	<meta name="theme-color" content="#ffffff" />
</svelte:head>

<main class="home">
	<section class="card" aria-labelledby="page-title">
		<h1 id="page-title">対戦をはじめよう</h1>
		<p class="description">参加者ID（学籍番号）を入力してください。番号の偶奇に合わせて対戦順を設定します。</p>

		<form onsubmit={startMatching}>
			<label for="student-id">参加者ID（学籍番号）</label>
			<div class="input-wrap">
				<input
					id="student-id"
					bind:value={studentId}
					autocomplete="off"
					autocapitalize="characters"
					pattern="[A-Za-z0-9]+"
					placeholder="学籍番号"
					aria-describedby="input-hint error-message"
					required
				/>
			</div>
			<p id="input-hint" class="hint">英数字で入力してください</p>
			<p id="error-message" class="error" aria-live="polite">{errorMessage}</p>
			<button type="submit">マッチングへ <span aria-hidden="true">→</span></button>
		</form>

		<div class="sequence-note">
			<p>最初の対戦は管理番号 <strong>1</strong> から始まります</p>
		</div>
	</section>
	<footer>6 × 6 OTHELLO MATCH</footer>
</main>

<style>
	:global(*) { box-sizing: border-box; }
	:global(html), :global(body) { margin: 0; min-height: 100%; background: #fff; }
	:global(body) { font-family: Arial, "Noto Sans JP", "Yu Gothic", sans-serif; color: #222; }
	:global(button), :global(input) { font: inherit; }
	.home { min-height: 100svh; display: grid; place-items: center; padding: 24px; background: #fff; }
	.card { width: min(100%, 440px); padding: 28px; border: 1px solid #ddd; border-radius: 8px; background: #fff; }
	h1 { margin: 0 0 10px; font-size: 28px; }
	.description { margin: 0; color: #555; font-size: 14px; line-height: 1.7; }
	form { margin-top: 28px; }
	label { display: block; margin-bottom: 8px; font-size: 14px; font-weight: 700; }
	.input-wrap { position: relative; }
	input { width: 100%; height: 48px; padding: 0 12px; border: 1px solid #aaa; border-radius: 4px; background: #fff; color: #222; font-size: 16px; }
	input:focus { outline: 2px solid #555; outline-offset: 1px; }
	.hint { margin: 7px 0 0; color: #666; font-size: 12px; }
	.error { min-height: 20px; margin: 7px 0 0; color: #b00020; font-size: 12px; }
	button { width: 100%; min-height: 48px; margin-top: 10px; border: 0; border-radius: 4px; background: #333; color: #fff; font-weight: 700; cursor: pointer; }
	button:hover { background: #111; }
	.sequence-note { margin-top: 22px; padding-top: 16px; border-top: 1px solid #ddd; color: #555; font-size: 13px; }
	.sequence-note p { margin: 0; }
	footer { margin-top: 16px; color: #777; font-size: 11px; }
</style>
