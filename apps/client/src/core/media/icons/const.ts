import BackArrowDark from '@/assets/icons/back/back-arrow-dark.svg?raw';
import BackArrowLight from '@/assets/icons/back/back-arrow-light.svg?raw';
import BluetoothDark from '@/assets/icons/connectionType/bluetooth-dark.svg?raw';
import BluetoothLight from '@/assets/icons/connectionType/bluetooth-light.svg?raw';
import LanDark from '@/assets/icons/connectionType/lan-dark.svg?raw';
import LanLight from '@/assets/icons/connectionType/lan-light.svg?raw';
import OnlineDark from '@/assets/icons/connectionType/online-dark.svg?raw';
import OnlineLight from '@/assets/icons/connectionType/online-light.svg?raw';
import ExitDark from '@/assets/icons/exit/exit-dark.svg?raw';
import ExitLight from '@/assets/icons/exit/exit-light.svg?raw';
import LockDark from '@/assets/icons/locked/lock-dark.svg?raw';
import LockLight from '@/assets/icons/locked/lock-light.svg?raw';
import BlindDark from '@/assets/icons/logo/blind-dark.svg?raw';
import BlindLight from '@/assets/icons/logo/blind-light.svg?raw';
import BlindTextRightDark from '@/assets/icons/logo/blind-text-right-dark.svg?raw';
import BlindTextRightLight from '@/assets/icons/logo/blind-text-right-light.svg?raw';
import RotateDeviceDark from '@/assets/icons/orientation/rotate-device-dark.svg?raw';
import RotateDeviceLight from '@/assets/icons/orientation/rotate-device-light.svg?raw';
import SettingsDark from '@/assets/icons/settings/settings-dark.svg?raw';
import SettingsLight from '@/assets/icons/settings/settings-light.svg?raw';

export const ICONS_ASSETS = {
  back: {
    backArrowDark: BackArrowDark,
    backArrowLight: BackArrowLight,
  },
  connectiontype: {
    bluetoothDark: BluetoothDark,
    bluetoothLight: BluetoothLight,
    lanDark: LanDark,
    lanLight: LanLight,
    onlineDark: OnlineDark,
    onlineLight: OnlineLight,
  },
  exit: {
    exitDark: ExitDark,
    exitLight: ExitLight,
  },
  locked: {
    lockDark: LockDark,
    lockLight: LockLight,
  },
  logo: {
    blindDark: BlindDark,
    blindLight: BlindLight,
    blindTextRightDark: BlindTextRightDark,
    blindTextRightLight: BlindTextRightLight,
  },
  orientation: {
    rotateDeviceDark: RotateDeviceDark,
    rotateDeviceLight: RotateDeviceLight,
  },
  settings: {
    settingsDark: SettingsDark,
    settingsLight: SettingsLight,
  },
} as const;
