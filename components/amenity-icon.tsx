import {
  Bath,
  BedDouble,
  CCTV,
  Check,
  Fan,
  Furniture,
  Kitchen,
  Laundry,
  Parking,
  Wifi,
} from "./solar-icons";

export function AmenityIcon({ value }: { value: string }) {
  const Icon = /wi.?fi|internet/i.test(value)
    ? Wifi
    : /cr\b|bath|toilet/i.test(value)
      ? Bath
      : /fan|air.?con|bentilador/i.test(value)
        ? Fan
        : /park/i.test(value)
          ? Parking
          : /kitchen|kusina|cook/i.test(value)
            ? Kitchen
            : /laundry|labah/i.test(value)
              ? Laundry
              : /furnish|sofa/i.test(value)
                ? Furniture
                : /cctv/i.test(value)
                  ? CCTV
                  : /bed/i.test(value)
                    ? BedDouble
                    : Check;
  return <Icon size={19} className="amenity-icon" />;
}
