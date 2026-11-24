import { useCallback, useState } from 'react';
import { toast } from '../components/Layout';
import { companyParam, useClearCompanyParam } from '../generator/Generator';
import { money } from '../generator/model';
import { useAutosave, Workspace } from '../generator/Workspace';
import { load, nextMonth, periodLabel, save, totals, type Payslip } from './model';
import { PayslipEditor } from './PayslipEditor';
import { PayslipPaper } from './PayslipPaper';

function initial(): Payslip {
  const p = load();
  const company = companyParam();
  return company && !p.company.name.trim() ? { ...p, company: { ...p.company, name: company } } : p;
}

export function PayslipGenerator() {
  const [p, setP] = useState(initial);
  const update = useCallback((patch: Partial<Payslip> | ((x: Payslip) => Partial<Payslip>)) => {
    setP((x) => ({ ...x, ...(typeof patch === 'function' ? patch(x) : patch) }));
  }, []);
  const saved = useAutosave(p, save);
  useClearCompanyParam();

  const onNew = () => {
    const prev = p;
    const next = nextMonth(p);
    setP(next);
    toast(`Payslip for ${periodLabel(next.period)} started with the same pay lines.`, { action: 'Undo', onAction: () => setP(prev), timeout: 6000 });
  };

  const who = p.employee.name.trim().replace(/\s+/g, '-');
  return (
    <Workspace
      editor={<PayslipEditor p={p} update={update} />}
      renderPaper={(ref) => <PayslipPaper ref={ref} p={p} />}
      paperSize={p.paper}
      filename={['Payslip', who, p.period].filter(Boolean).join('_')}
      amount={`Net ${money(totals(p).net, p.currency)}`}
      saved={saved}
      onNew={onNew}
      newTitle="Start next month's payslip"
      pitch="Running payroll every month? Acodax handles WPS salary files, leave, gratuity and payslips for your whole team."
    />
  );
}
