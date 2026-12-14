import './Tag.scss';
import { toneOf } from "../../utils/customer.ts";

function Tag ({ name }: { name: string }) {
  return <span className={`tag tag--${toneOf(name)}`}>{name}</span>;
}

export default Tag;
