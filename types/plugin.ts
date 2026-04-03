import { KeyValuePair } from './data';

export interface Plugin {
  id: PluginID;
  name: PluginName;
  requiredKeys: KeyValuePair[];
}

export interface PluginKey {
  pluginId: PluginID;
  requiredKeys: KeyValuePair[];
}

export enum PluginID {
  GOOGLE_SEARCH = 'google-search',
  AI_SKILLS = 'ai-skills',
}

export enum PluginName {
  GOOGLE_SEARCH = 'Google Search',
  AI_SKILLS = 'AI Skills',
}

export const Plugins: Record<PluginID, Plugin> = {
  [PluginID.GOOGLE_SEARCH]: {
    id: PluginID.GOOGLE_SEARCH,
    name: PluginName.GOOGLE_SEARCH,
    requiredKeys: [
      {
        key: 'GOOGLE_API_KEY',
        value: '',
      },
      {
        key: 'GOOGLE_CSE_ID',
        value: '',
      },
    ],
  },

  [PluginID.AI_SKILLS]: {
    id: PluginID.AI_SKILLS,
    name: PluginName.AI_SKILLS,
    requiredKeys: [],
  },
};

export const PluginList = Object.values(Plugins);
