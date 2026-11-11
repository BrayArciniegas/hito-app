import { NativeTabs } from 'expo-router/native-tabs';
import { useColors } from '@/theme';

export default function TabsLayout() {
  const Colors = useColors();
  return (
    <NativeTabs
      backgroundColor={Colors.tarjeta}
      indicatorColor={Colors.suave}
      iconColor={{ default: Colors.textoSuave, selected: Colors.marca }}
      labelStyle={{ default: { color: Colors.textoSuave }, selected: { color: Colors.marca } }}>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Explorar</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'mountain.2', selected: 'mountain.2.fill' }} md="landscape" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="salidas">
        <NativeTabs.Trigger.Label>Salidas</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'person.3', selected: 'person.3.fill' }} md="groups" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="grabar">
        <NativeTabs.Trigger.Label>Grabar</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'record.circle', selected: 'record.circle.fill' }}
          md="radio_button_checked"
          selectedColor={Colors.textoDestacado}
        />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="ranking">
        <NativeTabs.Trigger.Label>Ranking</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'trophy', selected: 'trophy.fill' }} md="leaderboard" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="perfil">
        <NativeTabs.Trigger.Label>Perfil</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'person', selected: 'person.fill' }} md="person" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
