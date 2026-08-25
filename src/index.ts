import joplin from 'api';
import { MenuItemLocation, ToolbarButtonLocation } from 'api/types';
import { COMMAND_CONFIGURE, MENU_ID } from './constants';
import { openConfigureDialog } from './configureDialog';
import { registerPluginSettings } from './settings';

joplin.plugins.register({
	onStart: async function() {
		await registerPluginSettings();

		await joplin.commands.register({
			name: COMMAND_CONFIGURE,
			label: 'Configure Bullet Joplin',
			iconName: 'fas fa-cog',
			execute: async () => {
				await openConfigureDialog();
			},
		});

		const { platform } = await joplin.versionInfo();

		if (platform === 'desktop') {
			await joplin.views.menus.create(
				MENU_ID,
				'Bullet Joplin',
				[{ commandName: COMMAND_CONFIGURE }],
				MenuItemLocation.Tools,
			);
		} else {
			// Menus are desktop-only; expose the same command on mobile via the editor toolbar.
			await joplin.views.toolbarButtons.create(
				'bulletJoplinConfigureButton',
				COMMAND_CONFIGURE,
				ToolbarButtonLocation.EditorToolbar,
			);
		}
	},
});
