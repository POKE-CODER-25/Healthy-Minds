import { ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

type AnimatedEntranceProps = {
  children: ReactNode;
  delay?: number;
};

export function AnimatedEntrance({ children, delay = 0 }: AnimatedEntranceProps) {
  return (
    <Animated.View entering={FadeInDown.delay(delay).duration(360).springify()} style={styles.wrap}>
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: '100%',
  },
});
