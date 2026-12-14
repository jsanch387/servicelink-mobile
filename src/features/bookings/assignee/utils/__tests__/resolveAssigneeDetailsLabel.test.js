import {
  readSignedInPersonName,
  resolveAssigneeDetailsLabel,
} from '../resolveAssigneeDetailsLabel';

describe('resolveAssigneeDetailsLabel', () => {
  it('says Unassigned when nobody is on the job', () => {
    expect(resolveAssigneeDetailsLabel({ assignedUserId: null })).toBe('Unassigned');
  });

  it('uses a real roster name', () => {
    expect(
      resolveAssigneeDetailsLabel({
        assignedUserId: 'mem-1',
        rosterLabel: 'Sam Rivera',
        selfUserId: 'mem-1',
        selfName: 'Jordan Lee',
      }),
    ).toBe('Sam Rivera');
  });

  it('shows the signed-in person instead of Member', () => {
    expect(
      resolveAssigneeDetailsLabel({
        assignedUserId: 'mem-1',
        rosterLabel: 'Member',
        selfUserId: 'mem-1',
        selfName: 'Jordan Lee',
      }),
    ).toBe('Jordan Lee');
    expect(
      resolveAssigneeDetailsLabel({
        assignedUserId: 'mem-1',
        rosterLabel: null,
        selfUserId: 'mem-1',
        selfName: '',
      }),
    ).toBe('You');
  });
});

describe('readSignedInPersonName', () => {
  it('reads the account name and skips a blank account', () => {
    expect(readSignedInPersonName({ user_metadata: { full_name: 'Jordan Lee' } })).toBe(
      'Jordan Lee',
    );
    expect(readSignedInPersonName({ user_metadata: {} })).toBe('');
  });
});
