import argparse
import json

from converter import convert_meetup_csv_to_leaflet_json


def main():
    parser = argparse.ArgumentParser(description="Convert Meetup members CSV -> Leaflet JSON (points + heat + recency + join dates).")
    parser.add_argument("csv_path", help="Path to Meetup CSV export")
    parser.add_argument("--out", default="./out", help="Output directory")
    parser.add_argument("--no-aggregate", action="store_true", help="Disable coordinate aggregation")
    parser.add_argument("--decimals", type=int, default=3, help="Rounding decimals when aggregating")
    args = parser.parse_args()

    meta = convert_meetup_csv_to_leaflet_json(
        args.csv_path,
        out_dir=args.out,
        aggregate=not args.no_aggregate,
        aggregate_precision_decimals=args.decimals,
    )

    print("Wrote:")
    print(json.dumps(meta, indent=2))


if __name__ == "__main__":
    main()
