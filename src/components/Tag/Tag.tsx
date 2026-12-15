import './Tag.scss';
import { getTagColor } from "../../utils/common.ts";

function Tag ({ name }: { name: string }) {
  const c = getTagColor(name);

  // inline style wins over the old .tag--<tone> classes, so colors match the picker exactly
  return (
    <span className="tag" style={{ background: c.bg, color: c.text, border: `1px solid ${c.border}` }}>
      {name}
    </span>
  );
}

export default Tag;
