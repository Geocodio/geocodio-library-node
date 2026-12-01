import Geocodio, { DistanceMode } from 'geocodio-library-node';

const geocoder = new Geocodio('test-key');
const address = '1600 Pennsylvania Ave NW, Washington DC';
const coordinates = '38.8977,-77.0365';
const distanceOptions = {
  destinations: ['38.9072,-77.0369,capitol'],
  distanceMode: DistanceMode.Straightline
};

geocoder.geocode(address, [], null);
geocoder.reverse(coordinates, [], null);
geocoder.geocode([address], [], null);
geocoder.reverse([coordinates], [], null);
geocoder.geocode(address, [], null, distanceOptions);
geocoder.reverse(coordinates, [], null, distanceOptions);
geocoder.geocode(address, [], undefined, distanceOptions);
geocoder.reverse(coordinates, [], undefined, distanceOptions);
