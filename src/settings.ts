import joplin from 'api';
import { SettingItemType } from 'api/types';
import { SETTING_BULLET_FOLDER_ID, SETTINGS_SECTION_ID, UNSET_FOLDER_VALUE } from './constants';
import { getAllNotebooks, notebookOptions } from './folders';

export async function registerPluginSettings(): Promise<void> {
	await joplin.settings.registerSection(SETTINGS_SECTION_ID, {
		label: 'Bullet Joplin',
		description: 'Configure the notebook used as your Bullet Journal folder.',
		iconName: 'fas fa-list',
	});

	const folders = await getAllNotebooks();
	const options = {
		[UNSET_FOLDER_VALUE]: 'Select a notebook…',
		...notebookOptions(folders),
	};

	await joplin.settings.registerSettings({
		[SETTING_BULLET_FOLDER_ID]: {
			value: UNSET_FOLDER_VALUE,
			type: SettingItemType.String,
			section: SETTINGS_SECTION_ID,
			public: true,
			isEnum: true,
			label: 'Bullet Joplin Folder',
			description: 'Notebook that will be used as the Bullet Journal folder.',
			options,
		},
	});
}

export async function getBulletJournalFolderId(): Promise<string> {
	return await joplin.settings.value(SETTING_BULLET_FOLDER_ID) as string;
}

export async function setBulletJournalFolderId(folderId: string): Promise<void> {
	await joplin.settings.setValue(SETTING_BULLET_FOLDER_ID, folderId);
}
