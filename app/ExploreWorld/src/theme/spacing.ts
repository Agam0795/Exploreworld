// 4-point spacing grid
const base = 4;

export const spacing = {
  px:    1,
  0.5:   base * 0.5,   // 2
  1:     base * 1,     // 4
  1.5:   base * 1.5,   // 6
  2:     base * 2,     // 8
  2.5:   base * 2.5,   // 10
  3:     base * 3,     // 12
  4:     base * 4,     // 16
  5:     base * 5,     // 20
  6:     base * 6,     // 24
  7:     base * 7,     // 28
  8:     base * 8,     // 32
  10:    base * 10,    // 40
  12:    base * 12,    // 48
  14:    base * 14,    // 56
  16:    base * 16,    // 64
  20:    base * 20,    // 80
  24:    base * 24,    // 96
  32:    base * 32,    // 128
};

export const borderRadius = {
  none:     0,
  sm:       4,
  base:     8,
  md:       12,
  lg:       16,
  xl:       24,
  '2xl':    32,
  full:     9999,
};

export const shadow = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  base: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 6,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 10,
  },
  colored: (color: string) => ({
    shadowColor: color,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  }),
};
