import { Image } from 'react-native';

const BRAND_SYMBOL = require('../../../assets/icon.png');

/** The in-app mark reuses the exact production icon; adjacent copy owns accessibility. */
export function BrandMark({ size = 40, style }) {
  return (
    <Image
      source={BRAND_SYMBOL}
      style={[{ width: size, height: size }, style]}
      resizeMode="contain"
      accessible={false}
      importantForAccessibility="no"
    />
  );
}

