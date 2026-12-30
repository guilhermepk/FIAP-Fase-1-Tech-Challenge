export function stringArrayToString(
  array: Array<string>
): string {
  if (array.length == 0) return '';

  return array.map((reason, index) => {
    if (index == array.length - 1) return reason;

    if (index != array.length - 2) return reason + ', '
    else return reason + ' e '
  }).join('');
}