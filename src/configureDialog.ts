import joplin from 'api';
import { ToastType } from 'api/types';
import { CONFIGURE_DIALOG_ID, UNSET_FOLDER_VALUE } from './constants';
import { getAllNotebooks, notebookOptions } from './folders';
import { getBulletJournalFolderId, setBulletJournalFolderId } from './settings';

let dialogHandle: string | null = null;

function escapeHtml(value: string): string {
	return value
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;');
}

async function getDialogHandle(): Promise<string> {
	if (!dialogHandle) {
		dialogHandle = await joplin.views.dialogs.create(CONFIGURE_DIALOG_ID);
		await joplin.views.dialogs.setButtons(dialogHandle, [
			{ id: 'ok', title: 'Save' },
			{ id: 'cancel', title: 'Cancel' },
		]);
		await joplin.views.dialogs.setFitToContent(dialogHandle, true);
	}

	return dialogHandle;
}

export async function openConfigureDialog(): Promise<void> {
	const handle = await getDialogHandle();
	const folders = await getAllNotebooks();
	const selectedId = await getBulletJournalFolderId();
	const options = notebookOptions(folders);

	const optionHtml = [
		`<option value="${UNSET_FOLDER_VALUE}">Select a notebook…</option>`,
		...Object.entries(options).map(([id, title]) => {
			const selected = id === selectedId ? ' selected' : '';
			return `<option value="${escapeHtml(id)}"${selected}>${escapeHtml(title)}</option>`;
		}),
	].join('\n');

	const emptyHint = folders.length === 0
		? '<p class="hint">No notebooks were found. Create a notebook in Joplin first, then open this menu again.</p>'
		: '';

	await joplin.views.dialogs.setHtml(handle, `
		<style>
			.configure {
				font-family: sans-serif;
				min-width: 320px;
				padding: 8px 4px 0;
			}
			h1 {
				font-size: 1.1rem;
				margin: 0 0 12px;
			}
			label {
				display: block;
				font-weight: 600;
				margin-bottom: 6px;
			}
			select {
				width: 100%;
				padding: 6px;
			}
			.hint {
				color: #666;
				font-size: 0.9rem;
				margin-top: 8px;
			}
		</style>
		<div class="configure">
			<h1>Configure Bullet Joplin</h1>
			<form name="config">
				<label for="folderId">Bullet Joplin Folder</label>
				<select id="folderId" name="folderId">
					${optionHtml}
				</select>
			</form>
			${emptyHint}
		</div>
	`);

	const result = await joplin.views.dialogs.open(handle);
	if (result.id !== 'ok') {
		return;
	}

	const folderId = result.formData?.config?.folderId ?? UNSET_FOLDER_VALUE;
	await setBulletJournalFolderId(folderId);

	const selectedTitle = folderId && options[folderId]
		? options[folderId]
		: 'none';

	await joplin.views.dialogs.showToast({
		message: `Bullet Joplin Folder set to ${selectedTitle}`,
		type: ToastType.Success,
	});
}
