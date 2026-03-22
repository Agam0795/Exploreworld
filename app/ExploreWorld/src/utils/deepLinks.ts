import { Linking } from 'react-native';

// Deep link scheme: exploreworld://
// Examples:
//   exploreworld://destination/taj-mahal
//   exploreworld://booking/BK123456
//   exploreworld://explore?category=monument

export type DeepLinkRoute =
  | { screen: 'DestinationDetail'; params: { id: string } }
  | { screen: 'ETicket';           params: { bookingId: string } }
  | { screen: 'ExploreMap';        params?: { category?: string } };

export function parseDeepLink(url: string): DeepLinkRoute | null {
  try {
    const parsed = new URL(url);
    const path   = parsed.pathname.replace(/^\/\//, '');
    const parts  = path.split('/').filter(Boolean);

    if (parts[0] === 'destination' && parts[1]) {
      return { screen: 'DestinationDetail', params: { id: parts[1] } };
    }
    if (parts[0] === 'booking' && parts[1]) {
      return { screen: 'ETicket', params: { bookingId: parts[1] } };
    }
    if (parts[0] === 'explore') {
      const category = parsed.searchParams.get('category') ?? undefined;
      return { screen: 'ExploreMap', params: { category } };
    }
    return null;
  } catch {
    return null;
  }
}

export function buildDeepLink(route: DeepLinkRoute): string {
  switch (route.screen) {
    case 'DestinationDetail':
      return `exploreworld://destination/${route.params.id}`;
    case 'ETicket':
      return `exploreworld://booking/${route.params.bookingId}`;
    case 'ExploreMap': {
      const q = route.params?.category ? `?category=${route.params.category}` : '';
      return `exploreworld://explore${q}`;
    }
  }
}

export async function openExternalMap(latitude: number, longitude: number, label?: string): Promise<void> {
  const encodedLabel = encodeURIComponent(label ?? 'Destination');
  // Try Google Maps, fall back to Apple Maps
  const googleMaps = `comgooglemaps://?q=${latitude},${longitude}&zoom=15`;
  const appleMaps  = `maps://?q=${encodedLabel}&ll=${latitude},${longitude}`;
  const webMaps    = `https://maps.google.com/?q=${latitude},${longitude}`;

  const canOpenGoogle = await Linking.canOpenURL(googleMaps);
  if (canOpenGoogle) {
    await Linking.openURL(googleMaps);
    return;
  }

  const canOpenApple = await Linking.canOpenURL(appleMaps);
  if (canOpenApple) {
    await Linking.openURL(appleMaps);
    return;
  }

  await Linking.openURL(webMaps);
}
