import { Text, TextProps } from 'react-native';
import { colors, fonts } from '../theme';

// Text mit den Schriften der App. `display` = Überschriftenschrift.
export function T({ display, style, ...rest }: TextProps & { display?: boolean }) {
  return <Text {...rest} style={[{ fontFamily: display ? fonts.display : fonts.body, color: colors.ink }, style]} />;
}
