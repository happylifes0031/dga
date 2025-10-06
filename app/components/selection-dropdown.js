import { Logo } from './logo';
import { Navigation } from './navigation';

export const SelectionDropDown = ({ arrayContent, selectedID, selectedMethod, selectTitle }) => (
  <div className="selection-dropdown">
    <label>Selecteer diëtist: </label>
    <select
      className="select"
      value={selectedID || ''} // Dit moet de id zijn
      onChange={selectedMethod}
    >
      <option value="">-- {selectTitle} --</option>
      {arrayContent?.map((d, i) => (
        <option key={d.id} value={d.id}>
          {d.name}
        </option>
      ))}
    </select>
  </div>
);