// Dataset: real species records for Vietnam.
// `lost` may be a year (2010) or text like 'Không rõ' / '~1980'; see lostLabel().
// `accent` drives the per-card tint and the fallback aura colour.
// Media is optional; photo = the still, video/audio = detail view.
//
// The informational fields (status, vnStatus, facts, habitat, traits, threats,
// timeline) are all OPTIONAL on purpose: an entry that only has a blurb renders
// exactly as it did before, so the dataset can be filled in one species at a time.

// IUCN Red List categories. `status` is the GLOBAL assessment; the Vietnam-specific
// situation goes in `vnStatus`, because for most of this list the two differ sharply;
// the great hornbill is Vulnerable worldwide but gone from Vietnam's forests, and
// stating only one of those makes the other read as false.
export type Status = 'EX' | 'EW' | 'CR' | 'EN' | 'VU' | 'NT' | 'DD' | 'LC';

export const STATUS: Record<Status, { vi: string; tone: string }> = {
  EX: { vi: 'Tuyệt chủng',                tone: '#4a4038' },
  EW: { vi: 'Tuyệt chủng ngoài tự nhiên', tone: '#6b4a3a' },
  CR: { vi: 'Cực kỳ nguy cấp',            tone: '#8a3a2a' },
  EN: { vi: 'Nguy cấp',                   tone: '#9a6a2a' },
  VU: { vi: 'Sắp nguy cấp',               tone: '#7a7a3a' },
  NT: { vi: 'Sắp bị đe dọa',              tone: '#5a6a4a' },
  DD: { vi: 'Thiếu dữ liệu',              tone: '#5a5a5a' },
  LC: { vi: 'Ít quan tâm',                tone: '#4a6a4a' },
};

export interface Species {
  id: string;
  name: string;       // common name
  binomial: string;   // latin
  enName?: string;    // english common name, when the latin alone isn't recognisable
  lost: number | string;   // year (2010), or text like 'Không rõ' / '~1980'
  region: string;
  blurb: string;      // original, factual, short
  accent: string;     // hex tint (also the fallback aura colour)
  photo?: string;     // ASCII slug ('sao-la'), see photoSrc(); renditions built by npm run images
  video?: string;     // '/species/dodo.mp4', plays in the detail view on click (and in the grid only if no photo)
  audio?: string;     // '/species/dodo.mp3', plays in the detail view while sound is on

  status?: Status;    // global IUCN assessment
  vnStatus?: string;  // the Vietnam story, in one line
  facts?: { label: string; value: string }[];   // 2–4 scannable numbers
  habitat?: string;   // Phân bố & sinh cảnh
  traits?: string;    // Đặc điểm & tập tính, physical, diet, behaviour
  threats?: string[]; // short chips: 'Bẫy dây', 'Mất sinh cảnh', 'Săn bắt'
  timeline?: { year: string; text: string }[];
}

// Two renditions per photo (scripts/optimize-images.mjs writes both as WebP):
//   thumb  640px; the gallery polaroid + the preloader contact sheet
//   full  1024px; the detail view, fetched only when a card is opened
// Slugs are ASCII on purpose: the source files are named in Vietnamese, and those names
// break on deploy when the host normalizes the diacritics differently (NFD vs NFC).
export const photoSrc = (slug: string, size: 'thumb' | 'full' = 'thumb') =>
  `/species/${size}/${slug}.webp`;

// Short right-column token for the preloader register. `lost` is phrased inconsistently
// across the dataset (2010, '~1980', 'Không rõ', 'Tuyệt chủng ngoài tự nhiên 2024'), and the
// long strings would wreck a right-aligned column; so pull out a 4-digit year when the
// record has one, and fall back to an em dash when it doesn't.
export const lostYear = (lost: number | string) => {
  if (typeof lost === 'number') return String(lost);
  const m = lost.match(/\d{4}/);
  return m ? (lost.trim().startsWith('~') ? `~${m[0]}` : m[0]) : '-';
};

// Caption line for the card and the detail header. The old template was a bare
// `năm {lost}`, which read as "năm Không rõ" on the 20 entries with no known date;
// grammatically broken and, worse, silently implying every species has a date of death
// when most of these animals are still alive and simply gone from Vietnam. When there is
// no year, show what IS known: the conservation status.
export const lostLabel = (s: Species) => dateLabel(s) || (s.status ? STATUS[s.status].vi : 'Chưa xác định');

// The date on its own, or '' when the record has none. The detail panel uses this rather
// than lostLabel: it already shows a status badge, so lostLabel's status fallback would
// print the same words twice; and the doubled-up line is what pushed species with long
// binomials ('MUNTIACUS VUQUANGENSIS · CỰC KỲ NGUY CẤP') into a broken two-line wrap.
export const dateLabel = (s: Species) => {
  if (typeof s.lost === 'number') return `năm ${s.lost}`;

  const text = s.lost.trim();
  const year = lostYear(text);

  if (text.startsWith('~')) return `khoảng ${year.replace('~', '')}`;
  // 'Tuyệt chủng ngoài tự nhiên 2024' → 'Tuyệt chủng ngoài tự nhiên · 2024'
  if (year !== '-') return `${text.replace(/\s*~?\d{4}\s*/, ' ').trim()} · ${year}`;
  // No date at all. 'Không rõ' is not worth printing; a phrase like 'Tuyệt chủng ngoài
  // tự nhiên' is, since it says something the status badge doesn't.
  return text === 'Không rõ' ? '' : text;
};

export const SPECIES: Species[] = [
  { id: 'Cầy rái cá', name: 'Cầy Rái Cá', binomial: 'Cynogale bennettii', enName: 'Otter civet', lost: 'Không rõ', region: 'Vietnam', accent: '#8a7a52',
    photo: 'cay-rai-ca',
    status: 'EN',
    vnStatus: 'Không còn ghi nhận đáng tin cậy tại Việt Nam trong nhiều thập kỷ.',
    facts: [
      { label: 'Dài thân', value: '57–68 cm' },
      { label: 'Cân nặng', value: '3–5 kg' },
      { label: 'Suy giảm / 15 năm', value: '>50%' },
    ],
    habitat: 'Sống gắn với nước: rừng ngập nước vùng thấp, đầm lầy than bùn và các dải rừng ven sông suối. Vùng phân bố được xác nhận hiện nay chỉ còn ở nam Thái Lan, bán đảo Mã Lai, Sumatra và Borneo: những sinh cảnh đất ngập nước vốn bị chuyển đổi nhanh nhất Đông Nam Á.',
    traits: 'Một loài cầy đã tiến hóa để sống dưới nước: mũi có thể khép lại khi lặn, ria mép dài để dò tìm con mồi trong nước đục, bàn chân có màng và răng hàm bè rộng để nghiền vỏ cứng. Chúng săn cá, cua, động vật thân mềm và côn trùng nước, hoạt động chủ yếu về đêm nên cực kỳ hiếm khi được quan sát.',
    threats: ['Mất sinh cảnh đất ngập nước', 'Chuyển đổi rừng thành đồn điền', 'Ô nhiễm nguồn nước', 'Săn bắt'],
    blurb: 'Cầy rái cá được xếp vào nhóm nguy cấp (Endangered) do mất sinh cảnh, chuyển đổi rừng thành đất nông nghiệp và đồn điền, cùng với áp lực săn bắt ở một số khu vực. Các vùng đầm lầy và rừng ngập nước – môi trường sống quan trọng của loài – đang suy giảm nhanh, khiến quần thể ngày càng bị chia cắt.' },

  { id: 'Bò Xám', name: 'Bò Xám', binomial: 'Bos sauveli', enName: 'Kouprey', lost: '~1980', region: 'Vietnam', accent: '#9a6a3a',
    photo: 'bo-xam',
    status: 'CR',
    vnStatus: 'Nhiều khả năng đã tuyệt chủng; không có ghi nhận khoa học nào từ năm 1988.',
    facts: [
      { label: 'Cân nặng', value: '680–910 kg' },
      { label: 'Cao vai', value: '1,7–1,9 m' },
      { label: 'Lần cuối thấy', value: '1988' },
    ],
    habitat: 'Rừng thưa và rừng khộp xen đồng cỏ ở vùng thấp Đông Dương, chủ yếu bắc Campuchia, kéo sang nam Lào, tây Việt Nam và đông Thái Lan. Chúng cần những vùng chuyển tiếp giữa rừng và trảng cỏ, kiểu sinh cảnh đã bị thu hẹp gần hết bởi canh tác và định cư.',
    traits: 'Bò rừng thân cao, chân dài, con đực có bờm yếm rủ dài xuống gần mặt đất và cặp sừng cong với phần đầu sừng tở ra thành từng sợi, đặc điểm không có ở bất kỳ loài bò hoang nào khác. Sống thành đàn nhỏ, ăn cỏ, kiếm ăn vào sáng sớm và chiều muộn. Chỉ được khoa học mô tả năm 1937, và biến mất trước khi kịp được nghiên cứu đầy đủ.',
    threats: ['Chiến tranh Đông Dương', 'Săn bắt', 'Mất sinh cảnh', 'Bệnh từ gia súc'],
    timeline: [
      { year: '1937', text: 'Được khoa học mô tả lần đầu, từ một cá thể non ở Campuchia.' },
      { year: '1960', text: 'Được chọn làm động vật biểu tượng quốc gia của Campuchia.' },
      { year: '1988', text: 'Lần quan sát khoa học được xác nhận cuối cùng trong tự nhiên.' },
      { year: 'Nay', text: 'Nhiều thập kỷ khảo sát không tìm thấy bằng chứng nào về quần thể còn sống.' },
    ],
    blurb: 'Chiến tranh, săn bắt và mất sinh cảnh được xem là các nguyên nhân chính khiến quần thể suy giảm nghiêm trọng; dù đã có nhiều cuộc khảo sát trong nhiều thập kỷ, chưa có bằng chứng đáng tin cậy xác nhận một quần thể còn tồn tại trong tự nhiên. Vì vậy, bò xám thường được mô tả là có thể đã tuyệt chủng.' },

  { id: 'cá sấu xiêm', name: 'Cá Sấu Xiêm', binomial: 'Crocodylus siamensis', enName: 'Siamese crocodile', lost: 'Không rõ', region: 'Vietnam', accent: '#3a4a5a',
    photo: 'ca-sau-xiem',
    status: 'CR',
    vnStatus: 'Đã tuyệt chủng ngoài tự nhiên, sau đó được tái thả tại Vườn quốc gia Cát Tiên.',
    facts: [
      { label: 'Chiều dài', value: '2,1–3 m' },
      { label: 'Ngoài tự nhiên', value: '250–1.000' },
      { label: 'Trong nuôi nhốt', value: '>700.000' },
    ],
    habitat: 'Vùng nước ngọt chảy chậm: sông, hồ, đầm lầy và bàu nước theo mùa ở vùng thấp. Từng phân bố khắp Đông Nam Á lục địa, nay chỉ còn các quần thể rời rạc ở Campuchia, Lào và một vài điểm nhỏ trong khu vực.',
    traits: 'Cá sấu nước ngọt cỡ trung với gờ xương nổi rõ phía sau đầu. Ăn cá, rắn, lưỡng cư và động vật có vú nhỏ; ít hung dữ với người hơn nhiều so với cá sấu hoa cà. Con cái đắp ụ tổ bằng lá mục, đẻ 20–50 trứng và canh tổ cho đến khi trứng nở. Nghịch lý lớn nhất của loài là hàng trăm nghìn cá thể đang sống trong các trại nuôi, nhưng phần lớn đã lai tạp nên không dùng được cho tái thả.',
    threats: ['Mất sinh cảnh đất ngập nước', 'Thu bắt cho trại nuôi', 'Lai tạp nguồn gen', 'Đập thủy điện'],
    timeline: [
      { year: '1990s', text: 'Được xem là đã biến mất khỏi tự nhiên Việt Nam.' },
      { year: '2000s', text: 'Xét nghiệm di truyền chọn ra các cá thể thuần chủng để tái thả.' },
      { year: 'Sau đó', text: '60 cá thể thuần chủng được thả về Bàu Sấu, Cát Tiên: nỗ lực phục hồi quần thể hoang dã đầu tiên và thành công nhất của loài.' },
    ],
    blurb: 'Quần thể hoang dã hiện chỉ còn rải rác ở một số khu vực của Campuchia, Lào và một vài nơi khác trong khu vực; tại nhiều quốc gia trước đây từng phân bố, loài này đã suy giảm nghiêm trọng hoặc biến mất ngoài tự nhiên.' },

  { id: 'Hổ Đông Dương', name: 'Hổ Đông Dương', binomial: 'Panthera tigris corbetti', enName: 'Indochinese tiger', lost: 'Không rõ', region: 'Vietnam', accent: '#7a5a3a',
    photo: 'ho-dong-duong',
    status: 'EN',
    vnStatus: 'Được xem là đã tuyệt chủng về mặt chức năng tại Việt Nam, không còn quần thể sinh sản.',
    facts: [
      { label: 'Cân nặng', value: '150–195 kg' },
      { label: 'Còn ở Thái Lan', value: '~220' },
      { label: 'Mất vùng sống', value: '>90%' },
    ],
    habitat: 'Rừng thường xanh và rừng khộp trên núi ở Đông Dương. Vùng phân bố đã sụp đổ: các quần thể sinh sản ổn định hiện gần như chỉ còn trong các khu rừng được bảo vệ của Thái Lan, tập trung ở tổ hợp rừng miền Tây và Dong Phayayen–Khao Yai.',
    traits: 'Phân loài hổ có kích thước trung bình, sọc hẹp và dày hơn hổ Bengal, sống đơn độc trên những vùng lãnh thổ rộng. Mỗi con hổ trưởng thành cần một lượng thú móng guốc lớn để tồn tại, và chính điều đó là nguyên nhân sụp đổ: ngay cả nơi rừng còn nguyên vẹn, việc đặt bẫy tận diệt con mồi đã tạo ra những khu "rừng rỗng" không đủ nuôi một con hổ nào.',
    threats: ['Bẫy dây', 'Săn trộm', 'Cạn kiệt con mồi', 'Buôn bán trái phép'],
    timeline: [
      { year: '1990s', text: 'Còn ghi nhận rải rác ở một số khu rừng Việt Nam.' },
      { year: '2000s', text: 'Các đợt bẫy ảnh quy mô lớn không thu được hình ảnh hổ nào ở Việt Nam.' },
      { year: 'Nay', text: 'Giới chuyên môn xem hổ đã tuyệt chủng về mặt chức năng tại Việt Nam, Lào và Campuchia.' },
    ],
    blurb: 'Hiện nay, các quần thể sinh sản ổn định chủ yếu còn tập trung ở các khu rừng được bảo vệ của Thái Lan, trong khi nhiều quốc gia khác chỉ còn số lượng rất ít hoặc đã mất quần thể sinh sản.' },

  { id: 'hươu sao', name: 'Hươu Sao', binomial: 'Cervus nippon pseudaxis', enName: 'Vietnamese sika deer', lost: 'Không rõ', region: 'Vietnam', accent: '#5a6a7a',
    photo: 'huou-sao',
    status: 'EW',
    vnStatus: 'Tuyệt chủng ngoài tự nhiên; chỉ còn tồn tại trong các trại nuôi và vườn thú.',
    facts: [
      { label: 'Cân nặng', value: '30–50 kg' },
      { label: 'Cao vai', value: '~65–75 cm' },
      { label: 'Ngoài tự nhiên', value: '0' },
    ],
    habitat: 'Từng sống trong rừng thưa và vùng đồi thấp ở miền Bắc Việt Nam, có thể kéo sang tây nam Trung Quốc. Toàn bộ quần thể còn lại hiện nằm trong nuôi nhốt, tập trung nhiều ở các đàn hươu nuôi lấy nhung tại Nghệ An và Hà Tĩnh.',
    traits: 'Một trong những phân loài hươu sao nhỏ nhất, thích nghi với khí hậu nhiệt đới. Bộ lông nâu đỏ điểm những đốm trắng rõ nét giữ nguyên suốt cả năm, khác với hươu sao ôn đới vốn mất đốm vào mùa đông. Con đực có gạc phân nhánh, rụng và mọc lại hằng năm. Sống thành nhóm nhỏ, ăn cỏ, lá và chồi non.',
    threats: ['Săn bắt lấy thịt', 'Khai thác nhung làm thuốc', 'Mất sinh cảnh rừng thấp'],
    blurb: 'Với quần thể hoang dã ở Việt Nam, nhiều nguồn đánh giá rằng loài này đã biến mất khỏi tự nhiên. Nghịch lý là hươu sao Việt Nam vẫn còn khá nhiều, nhưng toàn bộ đều là hươu nuôi, và đã có những đề xuất dùng chính đàn nuôi này để tái thả về rừng.' },

  { id: 'Mang Trường Sơn', name: 'Mang Trường Sơn', binomial: 'Muntiacus truongsonensis', enName: 'Annamite muntjac', lost: 'Không rõ', region: 'Vietnam', accent: '#6a8a4a',
    photo: 'mang-truong-son',
    status: 'DD',
    vnStatus: 'Đặc hữu dãy Trường Sơn; số lượng và phạm vi phân bố vẫn chưa được xác định.',
    facts: [
      { label: 'Cân nặng', value: '~15 kg' },
      { label: 'Mô tả năm', value: '1997' },
      { label: 'Vùng phân bố', value: 'Trường Sơn' },
    ],
    habitat: 'Rừng thường xanh ẩm trên các sườn núi cao của dãy Trường Sơn, dọc biên giới Việt – Lào. Là một trong những loài thú đặc hữu của "điểm nóng" đa dạng sinh học này, cùng với sao la, mang lớn và thỏ vằn.',
    traits: 'Một trong những loài mang nhỏ nhất thế giới, chỉ bằng khoảng nửa con mang thường, với bộ lông sẫm màu và cặp gạc rất ngắn gần như chỉ là hai mấu nhọn. Sống đơn độc, hoạt động ban ngày, ăn lá, quả rụng và chồi non. Được mô tả cho khoa học năm 1997, chỉ 5 năm sau sao la, trong đợt phát hiện các loài thú lớn mới liên tiếp ở Trường Sơn.',
    threats: ['Bẫy dây', 'Mất sinh cảnh', 'Mở đường xuyên rừng'],
    blurb: 'Theo đánh giá của IUCN, tình trạng của loài hiện được xếp là Thiếu dữ liệu (Data Deficient – DD), do số lượng cá thể và phạm vi phân bố vẫn chưa được xác định đầy đủ. Tuy vậy, các nhà bảo tồn cho rằng mất sinh cảnh và săn bắt bằng bẫy dây là những mối đe dọa đáng kể đối với loài cũng như nhiều động vật đặc hữu khác của dãy Trường Sơn.' },

  { id: 'Thỏ vằn Trường Sơn', name: 'Thỏ Vằn Trường Sơn', binomial: 'Nesolagus timminsi', enName: 'Annamite striped rabbit', lost: 'Không rõ', region: 'Vietnam', accent: '#6a5a4a',
    photo: 'tho-van-truong-son',
    status: 'EN',
    vnStatus: 'Phần lớn vùng phân bố nằm ở Việt Nam, nơi mật độ bẫy dây thuộc hàng cao nhất thế giới.',
    facts: [
      { label: 'Cân nặng', value: '~1,5–2 kg' },
      { label: 'Mô tả năm', value: '2000' },
      { label: 'Suy giảm / 10 năm', value: '>50%' },
    ],
    habitat: 'Rừng thường xanh ẩm ở dãy Trường Sơn dọc biên giới Việt – Lào, với phần lớn vùng phân bố nằm trên lãnh thổ Việt Nam. Chỉ có hai loài thỏ vằn trên thế giới: loài này và một loài họ hàng ở Sumatra, cách nhau hàng nghìn cây số.',
    traits: 'Thỏ rừng nhỏ, tai ngắn, thân màu nâu vàng phủ những vệt sọc đen chạy dọc và phần mông màu đỏ nâu, kiểu hoa văn hiếm gặp ở thú. Hoạt động về đêm, ăn lá và thân cây cỏ mềm, sống đơn độc. Được mô tả cho khoa học năm 2000, và mãi đến năm 2019 mới được đánh giá lại từ "Thiếu dữ liệu" lên "Nguy cấp".',
    threats: ['Bẫy dây', 'Chó săn', 'Mất và phân mảnh sinh cảnh', 'Mở đường'],
    blurb: 'Mối đe dọa lớn nhất không phải là săn bắt có chủ đích mà là bẫy dây đặt để bắt nhiều loài thú rừng khác, khiến thỏ cũng bị mắc bẫy. Ngoài ra, mất và phân mảnh sinh cảnh do mở đường và chuyển đổi đất rừng cũng làm suy giảm quần thể.' },

  { id: 'Voọc Cát Bà', name: 'Voọc Cát Bà', binomial: 'Trachypithecus poliocephalus', enName: 'Cat Ba langur', lost: 'Không rõ', region: 'Vietnam', accent: '#4a6a7a',
    photo: 'vooc-cat-ba',
    status: 'CR',
    vnStatus: 'Đặc hữu đảo Cát Bà, không tồn tại ở bất kỳ nơi nào khác trên thế giới.',
    facts: [
      { label: 'Còn lại', value: '74–79' },
      { label: 'Đang sinh sản', value: '38' },
      { label: 'Thấp nhất', value: '~40 (2000)' },
    ],
    habitat: 'Chỉ sống trên các vách đá vôi dựng đứng và rừng trên núi đá của đảo Cát Bà, Hải Phòng. Toàn bộ quần thể thế giới nằm gọn trong một hòn đảo, không có quần thể dự phòng nào ở nơi khác nếu đàn này biến mất.',
    traits: 'Voọc lông đen với đầu và vai màu vàng kim rực rỡ, con non sinh ra có màu cam sáng rồi sẫm dần. Ăn lá, chồi và quả, ngủ trong các hốc đá vôi. Chúng đã thích nghi với một điều kiện khắc nghiệt hiếm thấy: nguồn nước ngọt trên đảo rất ít, và nghiên cứu bộ gen cho thấy loài này mang những biến đổi di truyền giúp chịu được nước lợ.',
    threats: ['Săn bắt lịch sử', 'Mất sinh cảnh', 'Quần thể quá nhỏ', 'Áp lực du lịch'],
    timeline: [
      { year: '1960s', text: 'Quần thể ước tính khoảng 2.400–2.700 cá thể.' },
      { year: '2000', text: 'Suy giảm còn khoảng 40 cá thể sau nhiều thập kỷ săn bắt.' },
      { year: '2006', text: 'Ghi nhận 64 cá thể sau khi chương trình bảo tồn được triển khai.' },
      { year: '2023', text: 'Tăng lên 74–79 cá thể, trong đó 38 con đang trong độ tuổi sinh sản.' },
    ],
    blurb: 'Săn bắt trái phép trong quá khứ và mất sinh cảnh đã khiến số lượng voọc Cát Bà suy giảm nghiêm trọng từ hàng nghìn cá thể xuống chỉ còn vài chục vào đầu những năm 2000. Đây là một trong những loài linh trưởng hiếm nhất thế giới, nhưng cũng là một trong số ít trường hợp quần thể đang tăng trở lại.' },

  { id: 'mang lớn', name: 'Mang Lớn', binomial: 'Muntiacus vuquangensis', enName: 'Large-antlered muntjac', lost: 'Không rõ', region: 'Vietnam', accent: '#b08a2a',
    photo: 'mang-lon',
    status: 'CR',
    vnStatus: 'Đặc hữu Trường Sơn; đã biến mất khỏi phần lớn vùng phân bố cũ tại Việt Nam.',
    facts: [
      { label: 'Cân nặng', value: '30–50 kg' },
      { label: 'Mô tả năm', value: '1994' },
      { label: 'Dài gạc', value: 'đến ~28 cm' },
    ],
    habitat: 'Rừng thường xanh còn tương đối nguyên vẹn ở dãy Trường Sơn, thuộc Việt Nam và Lào. Những quần thể còn lại chỉ tồn tại ở các vùng lõi ít bị đặt bẫy, số này đang thu hẹp rất nhanh.',
    traits: 'Loài mang lớn nhất thế giới, nặng gấp đôi mang thường, với cặp gạc dài và nặng khác hẳn những mấu gạc ngắn của các loài mang khác. Sống đơn độc trong rừng rậm, ăn lá, chồi và quả rụng. Được phát hiện năm 1994 tại khu vực Vũ Quang, cùng vùng rừng đã cho khoa học biết đến sao la hai năm trước đó.',
    threats: ['Bẫy dây', 'Săn bắt lấy thịt', 'Mất sinh cảnh'],
    blurb: 'Phạm vi phân bố của mang lớn tập trung ở dãy Trường Sơn, bao gồm các khu vực thuộc Việt Nam và Lào. Những quần thể còn lại chủ yếu tồn tại trong các khu rừng tương đối nguyên vẹn, vì vậy việc bảo vệ sinh cảnh và kiểm soát nạn săn bắt được xem là những biện pháp quan trọng nhất để bảo tồn loài động vật đặc hữu và hiếm gặp này.' },

  { id: 'Tê giác Java', name: 'Tê giác Java', binomial: 'Rhinoceros sondaicus annamiticus', enName: 'Vietnamese Javan rhinoceros', lost: 2010, region: 'Vietnam', accent: '#3a5a6a',
    photo: 'te-giac-java',
    status: 'EX',
    vnStatus: 'Phân loài Đông Dương đã tuyệt chủng hoàn toàn. Cá thể cuối cùng chết năm 2010.',
    facts: [
      { label: 'Cân nặng', value: '900–2.300 kg' },
      { label: 'Còn lại', value: '0' },
      { label: 'Toàn cầu (Java)', value: '~80' },
    ],
    habitat: 'Từng sống trong rừng ẩm vùng thấp và các bãi lầy ven sông khắp Đông Nam Á lục địa. Quần thể Việt Nam cuối cùng thu hẹp vào khu vực Cát Lộc thuộc Vườn quốc gia Cát Tiên. Loài này nay chỉ còn duy nhất một quần thể trên đảo Java, Indonesia.',
    traits: 'Tê giác một sừng, da xếp thành các nếp gấp lớn trông như áo giáp. Con cái thường không có sừng hoặc chỉ có một mấu nhỏ. Sống đơn độc, ăn chồi, lá và quả rụng, thường đằm mình trong bùn để chống nóng và ký sinh trùng. Quần thể Việt Nam từng được cho là đã tuyệt chủng cho đến khi được tái phát hiện năm 1988, rồi mất hẳn chỉ hơn hai thập kỷ sau đó.',
    threats: ['Săn trộm lấy sừng', 'Bảo vệ không đầy đủ', 'Quần thể quá nhỏ', 'Mất sinh cảnh'],
    timeline: [
      { year: '1988', text: 'Một thợ săn bắn hạ một cá thể, hé lộ rằng quần thể tưởng đã tuyệt chủng vẫn còn tồn tại ở Cát Tiên.' },
      { year: '2009–2010', text: '22 mẫu phân thu thập được, phân tích di truyền cho thấy tất cả đến từ một cá thể duy nhất.' },
      { year: '4/2010', text: 'Bộ xương cá thể cuối cùng được tìm thấy, chân bị bắn và sừng đã bị cưa mất.' },
      { year: '25/10/2011', text: 'WWF chính thức công bố tê giác Java đã tuyệt chủng tại Việt Nam.' },
    ],
    blurb: 'Tháng 4 năm 2010, bộ xương của cá thể tê giác cuối cùng tại Việt Nam được phát hiện với dấu hiệu bị bắn và cưa mất sừng. Sau các phân tích di truyền và khảo sát hiện trường, đến năm 2011 các tổ chức bảo tồn xác nhận tê giác Java đã tuyệt chủng tại Việt Nam. Đây được xem là một trong những thất bại đáng chú ý của công tác bảo tồn động vật hoang dã trong khu vực.' },

  { id: 'Chà vá chân xám', name: 'Chà vá chân xám', binomial: 'Pygathrix cinerea', enName: 'Grey-shanked douc', lost: 'Không rõ', region: 'Vietnam', accent: '#7a4a3a',
    photo: 'cha-va-chan-xam',
    status: 'CR',
    vnStatus: 'Đặc hữu Việt Nam, phân bố tại 6 tỉnh miền Trung và Tây Nguyên.',
    facts: [
      { label: 'Còn lại', value: '~1.000–2.000' },
      { label: 'Cân nặng', value: '8–11 kg' },
      { label: 'Ngoài khu bảo tồn', value: '~50%' },
    ],
    habitat: 'Rừng thường xanh và bán thường xanh ở Quảng Nam, Quảng Ngãi, Bình Định, Phú Yên, Gia Lai và Kon Tum. Đáng lo là khoảng một nửa số cá thể sống ngoài các khu bảo vệ, trong những mảnh rừng nhỏ và ngày càng bị chia cắt.',
    traits: 'Một trong những loài linh trưởng có màu sắc rực rỡ nhất thế giới: mặt vàng cam viền lông trắng, thân xám bạc, cẳng chân xám tro và đuôi trắng dài. Ăn lá là chính, ngoài ra còn ăn chồi non, hoa, quả và hạt. Sống thành đàn từ vài đến vài chục cá thể với cấu trúc xã hội phức tạp; hoạt động ban ngày và dành phần lớn thời gian kiếm ăn, nghỉ ngơi hoặc chải lông cho nhau: hành vi giúp duy trì mối quan hệ trong đàn.',
    threats: ['Săn bắt và bẫy', 'Mở đường', 'Chuyển đổi rừng', 'Phân mảnh sinh cảnh'],
    timeline: [
      { year: '1997', text: 'Được công nhận là loài riêng biệt, tách khỏi chà vá chân đỏ.' },
      { year: '2024', text: 'Phát hiện thêm quần thể mới tại rừng Khe Lim, Đại Lộc, Quảng Nam.' },
    ],
    blurb: 'Đây là loài ăn lá là chủ yếu, ngoài ra còn ăn chồi non, hoa, quả và hạt. Chà vá chân xám sống theo đàn nhiều cá thể, thường từ vài cá thể đến vài chục cá thể, với cấu trúc xã hội phức tạp. Chúng hoạt động ban ngày và dành phần lớn thời gian kiếm ăn, nghỉ ngơi hoặc chải lông cho nhau, hành vi giúp duy trì mối quan hệ trong đàn.' },

  { id: 'Voọc mũi hếch', name: 'Voọc mũi hếch', binomial: 'Rhinopithecus avunculus', enName: 'Tonkin snub-nosed monkey', lost: 'Không rõ', region: 'Vietnam', accent: '#5a7a5a',
    photo: 'vooc-mui-hech',
    status: 'CR',
    vnStatus: 'Đặc hữu miền Bắc Việt Nam; hơn 80% quần thể nằm trong một mảnh rừng duy nhất.',
    facts: [
      { label: 'Trưởng thành', value: '<250' },
      { label: 'Tại Khau Ca', value: '~160' },
      { label: 'Số điểm phân bố', value: '2' },
    ],
    habitat: 'Rừng trên núi đá vôi ở tỉnh Hà Giang, nay chỉ còn được biết đến ở hai mảnh rừng: Khau Ca và Quản Bạ. Mức độ tập trung này khiến loài cực kỳ mong manh, một biến cố tại Khau Ca có thể xóa sổ phần lớn quần thể thế giới.',
    traits: 'Linh trưởng lớn với chiếc mũi hếch ngược đặc trưng, môi dày màu hồng, lông trắng kem ở mặt và ngực tương phản với lưng đen. Ăn lá, quả và hạt; sống thành đàn lớn có thể tách ra thành các nhóm nhỏ khi kiếm ăn. Chúng gọi nhau bằng những tiếng kêu vang xa trong rừng núi đá. Từng được cho là đã tuyệt chủng cho đến khi được tái phát hiện vào năm 1989.',
    threats: ['Săn bắt', 'Phá rừng', 'Trồng thảo quả trong rừng', 'Quần thể quá nhỏ'],
    timeline: [
      { year: '1989', text: 'Được tái phát hiện sau nhiều thập kỷ không có ghi nhận nào.' },
      { year: '2024', text: 'Ước tính toàn cầu dưới 250 cá thể trưởng thành.' },
      { year: '2025', text: 'Đợt điều tra tại Khau Ca ghi nhận 160 cá thể, con số cao nhất từ khi bắt đầu giám sát.' },
    ],
    blurb: 'Voọc mũi hếch là một loài linh trưởng cực kỳ quý hiếm, chỉ sinh sống trong những khu rừng núi ở miền Bắc Việt Nam. Đây là một trong những loài khỉ nguy cấp nhất thế giới, nổi bật với chiếc mũi hếch đặc trưng và bộ lông có màu sắc tương phản, đồng thời được xem là biểu tượng quan trọng của công tác bảo tồn đa dạng sinh học tại Việt Nam.' },

  { id: 'Voọc đầu vàng', name: 'Voọc đầu vàng', binomial: 'Trachypithecus poliocephalus', enName: 'Golden-headed langur', lost: 'Không rõ', region: 'Vietnam', accent: '#4a3f33',
    photo: 'vooc-dau-vang',
    status: 'CR',
    vnStatus: 'Tên gọi khác của voọc Cát Bà, cùng một loài, chỉ sống trên đảo Cát Bà.',
    facts: [
      { label: 'Còn lại', value: '74–79' },
      { label: 'Cân nặng', value: '8–9 kg' },
      { label: 'Nơi phân bố', value: 'Đảo Cát Bà' },
    ],
    habitat: 'Rừng trên núi đá vôi và các vách đá ven biển của quần đảo Cát Bà. Đây là loài đặc hữu hẹp nhất trong danh sách này: toàn bộ cá thể trên thế giới sống trong một khu vực chỉ vài chục ki-lô-mét vuông.',
    traits: 'Đặt tên theo phần đầu và vai màu vàng kim nổi bật trên nền lông đen tuyền. Con non chào đời với bộ lông cam rực rồi chuyển màu trong năm đầu tiên. Ăn lá cây mọc trên núi đá vôi, ngủ trong các hốc đá cao khó tiếp cận, tập tính này đã cứu chúng khỏi bị săn bắt tận diệt trong giai đoạn suy giảm nghiêm trọng nhất.',
    threats: ['Săn bắt lịch sử', 'Quần thể quá nhỏ', 'Áp lực du lịch', 'Mất sinh cảnh'],
    blurb: 'Số lượng voọc đầu vàng đã suy giảm mạnh trong nhiều thập kỷ do săn bắt, mất sinh cảnh và tác động từ phát triển hạ tầng, du lịch. Từ quần thể ước tính hàng nghìn cá thể vào thập niên 1960, số lượng từng giảm xuống chỉ khoảng hơn 50 cá thể vào đầu những năm 2000. Nhờ lực lượng bảo vệ cộng đồng và chương trình bảo tồn dài hạn, đàn voọc đang tăng trở lại một cách chậm rãi.' },

  { id: 'Voi châu Á', name: 'Voi châu Á', binomial: 'Elephas maximus', enName: 'Asian elephant', lost: 'Không rõ', region: 'Vietnam', accent: '#6b5d48',
    photo: 'voi-chau-a',
    status: 'EN',
    vnStatus: 'Chỉ còn khoảng 100 cá thể hoang dã, sống thành các nhóm nhỏ bị chia cắt.',
    facts: [
      { label: 'Còn ở Việt Nam', value: '~100' },
      { label: 'Năm 1980', value: '~2.000' },
      { label: 'Cân nặng', value: '2.700–4.000 kg' },
    ],
    habitat: 'Rừng và vùng bìa rừng ở Tây Nguyên và một số tỉnh miền Trung. Đàn lớn nhất còn lại nằm ở Vườn quốc gia Yok Đôn, Đắk Lắk, với khoảng 60–65 cá thể. Các nhóm còn lại quá nhỏ và quá cách biệt nhau để có thể tự duy trì lâu dài.',
    traits: 'Động vật có vú trên cạn lớn nhất châu Á. Nhỏ hơn voi châu Phi, tai ngắn hơn và chỉ có một "ngón" ở đầu vòi. Sống theo đàn mẫu hệ do một con cái già dẫn dắt; ăn 150 kg thực vật mỗi ngày và di chuyển quãng đường dài, nhờ đó phát tán hạt và mở lối trong rừng, vai trò không loài nào thay thế được. Voi có trí nhớ dài hạn và những hành vi xã hội phức tạp, kể cả việc thương tiếc đồng loại đã chết.',
    threats: ['Mất và phân mảnh sinh cảnh', 'Xung đột voi – người', 'Săn trộm lấy ngà', 'Hạ tầng chia cắt rừng'],
    timeline: [
      { year: '1980', text: 'Ước tính khoảng 2.000 cá thể voi hoang dã ở Việt Nam.' },
      { year: 'Nay', text: 'Còn 91–129 cá thể theo số liệu của cơ quan kiểm lâm, giảm hơn 90% trong bốn thập kỷ.' },
    ],
    blurb: 'Voi châu Á là một loài voi bản địa của Nam Á và Đông Nam Á, đồng thời là loài động vật có vú trên cạn lớn nhất châu Á. Chúng nhỏ hơn voi châu Phi, có tai ngắn hơn và chỉ một "ngón" ở đầu vòi. Loài này giữ vai trò quan trọng trong hệ sinh thái rừng nhưng hiện đang đối mặt với nhiều mối đe dọa và được xếp vào nhóm có nguy cơ tuyệt chủng.' },

  // lost: 2000 is the last verified record in the wild. The old value said 'Tuyệt chủng
  // ngoài tự nhiên 2024', which the 2024 IUCN reassessment doesn't support; it moved the
  // species to Critically Endangered (Possibly Extinct in the Wild), not EW outright.
  { id: 'Gà lôi lam mào trắng', name: 'Gà lôi lam mào trắng', binomial: 'Lophura edwardsi', enName: "Edwards's pheasant", lost: 2000, region: 'Vietnam', accent: '#5c5036',
    photo: 'ga-loi-lam-mao-trang',
    status: 'CR',
    vnStatus: 'Đặc hữu Việt Nam. Không còn ghi nhận nào ngoài tự nhiên kể từ năm 2000.',
    facts: [
      { label: 'Ngoài tự nhiên', value: '0–49' },
      { label: 'Ghi nhận cuối', value: '2000' },
      { label: 'Trong nuôi nhốt', value: '~1.000' },
    ],
    habitat: 'Rừng thường xanh vùng thấp ở miền Trung Việt Nam, Hà Tĩnh, Quảng Bình, Quảng Trị và Thừa Thiên Huế. Loài này không tồn tại ở bất kỳ quốc gia nào khác, nên mất rừng thấp miền Trung đồng nghĩa với mất toàn bộ sinh cảnh của loài.',
    traits: 'Gà lôi cỡ trung, con trống có bộ lông xanh lam ánh thép, mào trắng ngắn và da mặt đỏ tươi; con mái màu nâu xám kín đáo. Sống dưới tán rừng ẩm, kiếm ăn trên mặt đất bằng cách bới lá mục tìm côn trùng, hạt và quả. Nghịch lý của loài là hàng nghìn cá thể vẫn đang sống trong các vườn thú và trại nuôi trên khắp thế giới, trong khi rừng quê hương của chúng đã im lặng suốt hơn hai thập kỷ.',
    threats: ['Mất rừng vùng thấp', 'Bẫy dây', 'Chất diệt cỏ thời chiến', 'Phân mảnh sinh cảnh'],
    timeline: [
      { year: '2000', text: 'Ghi nhận đáng tin cậy cuối cùng ngoài tự nhiên.' },
      { year: '2024', text: 'IUCN xếp loài vào nhóm Cực kỳ nguy cấp (Có thể đã tuyệt chủng ngoài tự nhiên).' },
      { year: 'Nay', text: 'Chương trình nhân nuôi bảo tồn chuẩn bị cho khả năng tái thả về rừng miền Trung.' },
    ],
    blurb: 'Gà lôi lam mào trắng là loài chim đặc hữu của rừng thấp miền Trung Việt Nam. Sự suy giảm quần thể chủ yếu do mất rừng, bẫy dây và các tác động lịch sử làm phân mảnh sinh cảnh. Sau nhiều năm khảo sát cường độ cao mà không thu được bằng chứng nào, loài hiện được xếp vào nhóm Cực kỳ nguy cấp và có thể đã tuyệt chủng ngoài tự nhiên.' },

  { id: 'Rùa Batagur phương Nam', name: 'Rùa Batagur phương Nam', binomial: 'Batagur affinis', enName: 'Southern river terrapin', lost: 'Tuyệt chủng ngoài tự nhiên', region: 'Vietnam', accent: '#7a5230',
    photo: 'rua-batagur-phuong-nam',
    status: 'CR',
    vnStatus: 'Đã tuyệt chủng ngoài tự nhiên tại Việt Nam, Thái Lan và Singapore.',
    facts: [
      { label: 'Dài mai', value: 'đến ~60 cm' },
      { label: 'Cân nặng', value: 'đến ~25 kg' },
      { label: 'Tổ ở Campuchia', value: '~3/năm' },
    ],
    habitat: 'Các con sông lớn và vùng cửa sông nước lợ. Phần lớn quần thể toàn cầu hiện nằm ở bán đảo Malaysia, cùng một quần thể sót lại duy nhất ở Đông Dương trên hệ thống sông Sre Ambel, nam Campuchia.',
    traits: 'Rùa nước lớn, mai xám ô liu, chân trước có màng bơi rộng. Con đực đổi màu trong mùa sinh sản: đầu và cổ chuyển sang đen tuyền, mống mắt từ vàng nhạt sang trắng kem. Chúng ăn chủ yếu thực vật thủy sinh và quả rụng ven sông. Con cái quay về đúng những bãi cát quen thuộc để đẻ trứng, chính tập tính tụ tập có thể đoán trước này đã khiến chúng bị khai thác cạn kiệt.',
    threats: ['Khai thác trứng', 'Mất bãi đẻ ven sông', 'Đánh bắt bằng lưới', 'Nạo vét và đập nước'],
    blurb: 'Do mất nơi sinh sống, khai thác trứng, săn bắt và các hoạt động trên sông, loài hiện được xếp vào nhóm Cực kỳ nguy cấp (Critically Endangered). Nhiều chương trình bảo tồn hiện tập trung vào bảo vệ bãi đẻ, ấp trứng nhân tạo, nuôi dưỡng con non và tái thả về tự nhiên.' },

  { id: 'Tê giác Sumatra', name: 'Tê giác Sumatra', binomial: 'Dicerorhinus sumatrensis', enName: 'Sumatran rhinoceros', lost: 'Không rõ', region: 'Vietnam', accent: '#6a5a3a',
    photo: 'te-giac-sumatra',
    status: 'CR',
    vnStatus: 'Từng phân bố tới Đông Dương; nay chỉ còn tồn tại ở Indonesia.',
    facts: [
      { label: 'Còn lại', value: '<80' },
      { label: 'Cân nặng', value: '500–960 kg' },
      { label: 'Số quốc gia', value: '1' },
    ],
    habitat: 'Rừng mưa vùng thấp và rừng núi. Vùng phân bố lịch sử trải từ chân Himalaya qua Myanmar, Thái Lan, Đông Dương xuống bán đảo Mã Lai và Sumatra. Hiện chỉ còn ở các vườn quốc gia Bukit Barisan, Gunung Leuser và Way Kambas của Indonesia, cùng một nhóm nhỏ mới được phát hiện ở Kalimantan.',
    traits: 'Loài tê giác nhỏ nhất còn tồn tại và là loài duy nhất còn sống thuộc chi Dicerorhinus, họ hàng gần nhất của tê giác lông mượt thời băng hà. Nổi bật với lớp lông thưa màu nâu đỏ phủ trên cơ thể và hai sừng. Sống đơn độc, ăn chồi, lá và quả rụng; giao tiếp với nhau bằng những tiếng kêu được ví như tiếng hát của cá voi. Vấn đề lớn nhất hiện nay không còn là săn trộm mà là sự cô lập: các cá thể sống quá xa nhau để tìm được bạn tình.',
    threats: ['Săn trộm lấy sừng', 'Cô lập quần thể', 'Mất rừng vùng thấp', 'Tỷ lệ sinh sản thấp'],
    blurb: 'Tê giác Sumatra là loài tê giác nhỏ nhất còn tồn tại và là loài duy nhất còn sống thuộc chi Dicerorhinus. Nổi bật với lớp lông thưa phủ trên cơ thể và hai sừng, loài này hiện nằm trong số các động vật có vú nguy cấp nhất thế giới, với quần thể hoang dã rất nhỏ và phân bố rải rác trên các đảo ở Indonesia.' },

  { id: 'Lợn vòi', name: 'Lợn vòi', binomial: 'Tapirus indicus', enName: 'Malayan tapir', lost: 'Không rõ', region: 'Vietnam', accent: '#2f2f33',
    photo: 'lon-voi',
    status: 'EN',
    vnStatus: 'Từng ghi nhận ở miền Nam Việt Nam; nay đã biến mất khỏi toàn bộ Đông Dương.',
    facts: [
      { label: 'Cân nặng', value: '250–350 kg' },
      { label: 'Dài thân', value: 'đến 2,4 m' },
      { label: 'Tuổi thọ', value: '~30 năm' },
    ],
    habitat: 'Rừng mưa vùng thấp gần nguồn nước. Vùng phân bố hiện tại chỉ còn ở bán đảo Mã Lai, nam Thái Lan, Sumatra và một phần Myanmar, đã rút hẳn khỏi phần lục địa Đông Dương phía bắc.',
    traits: 'Loài lợn vòi lớn nhất và là loài duy nhất còn tồn tại ở châu Á. Bộ lông đen với mảng trắng lớn vắt ngang lưng trông như một "tấm yên", kiểu ngụy trang phá vỡ hình dáng, khiến chúng gần như tàng hình dưới ánh trăng lốm đốm trong rừng. Con non có sọc và đốm trắng như quả dưa hấu. Chiếc vòi ngắn linh hoạt dùng để vơ lá và quả; chúng bơi giỏi và thường lặn xuống suối để tránh nóng. Hoạt động về đêm và sống đơn độc.',
    threats: ['Mất rừng vùng thấp', 'Chuyển đổi thành đồn điền', 'Bẫy và săn bắt', 'Tai nạn giao thông'],
    blurb: 'Đây là loài lợn vòi duy nhất còn tồn tại ở châu Á và nổi bật với bộ lông đen–trắng như một "tấm yên" trên lưng, đồng thời hiện được xếp vào nhóm có nguy cơ tuyệt chủng do mất môi trường sống và nạn săn bắt.' },

  { id: 'Bao Hoa Mai', name: 'Báo Hoa Mai', binomial: 'Panthera pardus delacouri', enName: 'Indochinese leopard', lost: 'Không rõ', region: 'Vietnam', accent: '#41505c',
    photo: 'bao-hoa-mai',
    status: 'CR',
    vnStatus: 'Nhiều khả năng đã biến mất khỏi Việt Nam; ghi nhận cuối cùng vào đầu những năm 2000.',
    facts: [
      { label: 'Cân nặng', value: '30–70 kg' },
      { label: 'Vùng sống còn lại', value: '~6%' },
      { label: 'Ghi nhận cuối ở VN', value: '~2000' },
    ],
    habitat: 'Rừng thường xanh và rừng khộp trên khắp Đông Nam Á lục địa. Phân loài Đông Dương nay chỉ còn khoảng 6% vùng phân bố lịch sử, và quần thể sinh sản cuối cùng của phía đông Đông Dương nằm ở miền đông Campuchia.',
    traits: 'Mèo lớn với hoa văn đốm hình hoa mai; ở Đông Nam Á tỷ lệ cá thể lông đen tuyền ("báo đen") cao bất thường, vẫn là báo hoa mai, chỉ khác gen sắc tố, và hoa văn vẫn hiện ra dưới ánh sáng nghiêng. Chúng leo trèo cực giỏi và thường kéo con mồi lên cây để giấu khỏi hổ và chó sói. Săn đơn độc, hoạt động chủ yếu về đêm, ăn từ thú móng guốc đến khỉ, chim và bò sát.',
    threats: ['Bẫy dây', 'Săn trộm lấy da và xương', 'Cạn kiệt con mồi', 'Mất sinh cảnh'],
    timeline: [
      { year: '1995–2013', text: 'Không một đợt bẫy ảnh nào tại Việt Nam ghi được hình ảnh báo hoa mai.' },
      { year: '~2000', text: 'Ghi nhận công bố cuối cùng tại Việt Nam, ở Vườn quốc gia Yok Đôn.' },
    ],
    blurb: 'Loài này phân bố rộng từ vùng hạ Sahara ở châu Phi đến Trung Á, tiểu lục địa Ấn Độ, Đông Á và một phần Viễn Đông Nga. Dù có phạm vi phân bố lớn hơn nhiều loài mèo lớn khác, nhiều quần thể và đặc biệt là ở ngoài châu Phi đã bị suy giảm do mất môi trường sống, xung đột với con người và săn bắt trái phép.' },

  { id: 'bao lua', name: 'Báo Lửa', binomial: 'Catopuma temminckii', enName: 'Asian golden cat', lost: 'Không rõ', region: 'Vietnam', accent: '#7a6a4a',
    photo: 'bao-lua',
    status: 'NT',
    vnStatus: 'Còn ghi nhận rải rác qua bẫy ảnh, nhưng ngày càng thưa thớt do bẫy dây.',
    facts: [
      { label: 'Cân nặng', value: '9–16 kg' },
      { label: 'Dài thân', value: '66–105 cm' },
      { label: 'Tuổi thọ', value: '~20 năm' },
    ],
    habitat: 'Nhiều kiểu rừng khác nhau, từ rừng mưa nhiệt đới vùng thấp đến rừng khô rụng lá và rừng thông trên núi cao tới 3.700 m, khả năng thích nghi rộng hiếm thấy ở mèo rừng châu Á. Phân bố từ Nepal và đông bắc Ấn Độ qua Đông Nam Á đến nam Trung Quốc.',
    traits: 'Mèo rừng cỡ trung với màu lông đa dạng bậc nhất trong họ mèo: từ vàng hung, nâu đỏ, xám tro đến đen tuyền, và có cả dạng đốm hoa văn: nhiều đến mức từng bị nhầm thành nhiều loài khác nhau. Đặc điểm nhận dạng ổn định là hai vệt trắng viền đen chạy dọc hai bên mặt. Săn đơn độc, ăn chim, thỏ, gặm nhấm và cả hoẵng non. Cực kỳ ít khi được quan sát ngoài tự nhiên, nên phần lớn hiểu biết về loài đến từ bẫy ảnh.',
    threats: ['Bẫy dây', 'Săn bắt lấy da và xương', 'Mất sinh cảnh rừng', 'Trả đũa do bắt gia cầm'],
    blurb: 'Báo lửa là tên gọi phổ biến của loài mèo hoang dã Asian golden cat, một loài thú ăn thịt cỡ trung sống tại các khu rừng ở Nam Á và Đông Nam Á. Loài này nổi bật bởi màu lông rất đa dạng, khả năng thích nghi với nhiều kiểu rừng, và là một trong những loài mèo bí ẩn nhất của châu Á do hiếm khi được quan sát trong tự nhiên.' },

  { id: 'Sếu đầu đỏ', name: 'Sếu đầu đỏ', binomial: 'Antigone antigone sharpii', enName: 'Eastern sarus crane', lost: 'Không rõ', region: 'Vietnam', accent: '#46535a',
    photo: 'seu-dau-do',
    status: 'VU',
    vnStatus: 'Nhiều năm liền không có cá thể nào về Tràm Chim; đang được tái thả từ năm 2024.',
    facts: [
      { label: 'Chiều cao', value: 'đến 1,8 m' },
      { label: 'Sải cánh', value: 'đến 2,5 m' },
      { label: 'Còn ở VN–CPC', value: '<160' },
    ],
    habitat: 'Đồng cỏ ngập nước theo mùa và ruộng lúa ở Đồng Tháp Mười. Vườn quốc gia Tràm Chim là nơi trú ngụ quan trọng nhất tại Việt Nam, sếu về đây kiếm ăn vào mùa khô, đào củ năng kim trên nền đất ẩm.',
    traits: 'Loài chim bay được cao nhất thế giới, với đầu và cổ trên phủ da đỏ trần không lông. Sếu kết đôi một vợ một chồng gần như suốt đời và củng cố mối quan hệ bằng những màn múa đối xứng, nhảy, cúi chào, tung cỏ lên trời, cùng tiếng gọi song ca đồng bộ vang xa hàng ki-lô-mét. Ăn củ, hạt, côn trùng và động vật nhỏ ở vùng nước nông.',
    threats: ['Mất đất ngập nước', 'Thay đổi chế độ lũ', 'Chuyển đổi mục đích sử dụng đất', 'Ô nhiễm nông nghiệp'],
    timeline: [
      { year: '2010', text: 'Quần thể hoang dã tại Việt Nam và Campuchia còn khoảng 850 cá thể.' },
      { year: '2020–2023', text: 'Không ghi nhận cá thể nào về Tràm Chim trong các năm 2020, 2022 và 2023.' },
      { year: '2024', text: 'Bốn cá thể quay lại kiếm ăn tại phân khu A5 sau khi sinh cảnh được phục hồi.' },
      { year: '2022–2032', text: 'Đồng Tháp triển khai kế hoạch 10 năm: nuôi và thả 100 cá thể, mục tiêu ít nhất 50 con sống sót.' },
    ],
    blurb: 'Sếu đầu đỏ đang đối mặt với nhiều áp lực do mất sinh cảnh đất ngập nước, chuyển đổi mục đích sử dụng đất, ô nhiễm và sự xáo trộn từ con người. Quần thể tại Đông Nam Á đã suy giảm đáng kể trong nhiều thập kỷ và gần như biến mất tại Việt Nam.' },

  { id: 'Hồng hoàng', name: 'Hồng hoàng', binomial: 'Buceros bicornis', enName: 'Great hornbill', lost: 'Không rõ', region: 'Vietnam', accent: '#3f4a52',
    photo: 'hong-hoang',
    status: 'VU',
    vnStatus: 'Đã trở nên cực kỳ hiếm; biến mất khỏi phần lớn các khu rừng từng ghi nhận.',
    facts: [
      { label: 'Sải cánh', value: 'đến 1,5 m' },
      { label: 'Cân nặng', value: '2–4 kg' },
      { label: 'Tuổi thọ', value: '~35–50 năm' },
    ],
    habitat: 'Rừng thường xanh nguyên sinh có nhiều cây cổ thụ. Loài này cần những cây gỗ lớn có hốc tự nhiên đủ rộng để làm tổ, đúng loại cây bị khai thác trước tiên, nên mất rừng già đồng nghĩa với mất chỗ sinh sản, ngay cả khi rừng vẫn còn.',
    traits: 'Chim rừng cỡ lớn với chiếc mũ sừng vàng rực trên mỏ và tiếng đập cánh nghe được từ cách xa hàng trăm mét. Tập tính làm tổ của chúng thuộc hàng khác thường nhất trong thế giới loài chim: con cái chui vào hốc cây rồi tự bịt kín cửa bằng bùn và phân, chỉ chừa một khe hẹp; suốt vài tháng ấp trứng và nuôi con, nó hoàn toàn phụ thuộc vào con đực mang thức ăn về. Ăn chủ yếu quả sung và quả rừng, nhờ đó là một trong những loài phát tán hạt quan trọng nhất của rừng nhiệt đới.',
    threats: ['Mất cây cổ thụ làm tổ', 'Khai thác gỗ', 'Săn bắt lấy mũ sừng', 'Bắt làm chim cảnh'],
    blurb: 'Hồng hoàng được xem là biểu tượng của những khu rừng nguyên sinh tại nhiều quốc gia châu Á và xuất hiện trong văn hóa của một số cộng đồng bản địa. Tuy nhiên, quần thể của chúng đang chịu áp lực từ mất sinh cảnh, khai thác rừng và săn bắt trái phép, và đã trở nên cực kỳ hiếm tại Việt Nam.' },

  { id: 'Gấu ngựa', name: 'Gấu ngựa', binomial: 'Ursus thibetanus', enName: 'Asian black bear', lost: 'Không rõ', region: 'Vietnam', accent: '#6e5236',
    photo: 'gau-ngua',
    status: 'VU',
    vnStatus: 'Quần thể hoang dã suy giảm nghiêm trọng; hàng trăm cá thể vẫn còn trong các trại nuôi.',
    facts: [
      { label: 'Cân nặng', value: '60–200 kg' },
      { label: 'Dài thân', value: '1,2–1,9 m' },
      { label: 'Tuổi thọ', value: '~25–30 năm' },
    ],
    habitat: 'Rừng trên núi, từ Iran qua dãy Himalaya, Trung Quốc, bán đảo Triều Tiên, vùng Viễn Đông của Nga đến Nhật Bản và nhiều nước Đông Nam Á. Ở Việt Nam, gấu ngựa từng phổ biến trong các khu rừng núi phía Bắc và Trường Sơn, nay chỉ còn ghi nhận thưa thớt.',
    traits: 'Dễ nhận ra nhờ vệt lông trắng hình chữ V trên ngực, nguồn gốc của tên gọi tiếng Anh "moon bear". Gấu ngựa là loài ăn tạp: quả, hạt, côn trùng, mật ong, động vật nhỏ và đôi khi xác động vật. Chúng leo trèo rất giỏi và dành nhiều thời gian trên cây để kiếm ăn và nghỉ ngơi, thậm chí bẻ cành làm "ổ" tạm trên cao. Ở những nơi chịu nhiều tác động của con người, chúng chuyển sang hoạt động lúc chạng vạng hoặc ban đêm.',
    threats: ['Nuôi nhốt lấy mật', 'Săn bắt và buôn bán', 'Mất sinh cảnh rừng núi', 'Xung đột với người'],
    blurb: 'Loài này phân bố từ Iran qua dãy Himalaya, Trung Quốc, bán đảo Triều Tiên, vùng Viễn Đông của Nga đến Nhật Bản và nhiều nước Đông Nam Á. Gấu ngựa là loài ăn tạp, sử dụng trái cây, hạt, côn trùng, mật ong, động vật nhỏ và đôi khi xác động vật. Chúng chủ yếu hoạt động lúc chạng vạng hoặc ban đêm ở những nơi có nhiều tác động của con người, đồng thời dành nhiều thời gian trên cây để kiếm ăn và nghỉ ngơi.' },

  { id: 'ca sau hoa ca', name: 'Cá Sấu Hoa Cà', binomial: 'Crocodylus porosus', enName: 'Saltwater crocodile', lost: 'Không rõ', region: 'Vietnam', accent: '#8a6a3e',
    photo: 'ca-sau-hoa-ca',
    status: 'LC',
    vnStatus: 'Đã biến mất khỏi tự nhiên Việt Nam, dù toàn cầu vẫn còn khá phổ biến.',
    facts: [
      { label: 'Chiều dài', value: 'đến ~6 m' },
      { label: 'Cân nặng', value: 'đến ~1.000 kg' },
      { label: 'Tuổi thọ', value: '>70 năm' },
    ],
    habitat: 'Cửa sông, rừng ngập mặn, đầm phá nước lợ và cả vùng biển ven bờ. Phân bố rộng từ Ấn Độ qua Đông Nam Á đến miền bắc Australia. Ở Việt Nam, loài từng sống ở các vùng cửa sông và rừng ngập mặn Nam Bộ, kể cả Cần Giờ và U Minh.',
    traits: 'Loài bò sát lớn nhất còn tồn tại trên Trái Đất và là loài có lực cắn mạnh nhất từng được đo. Chúng chịu được cả nước ngọt lẫn nước mặn, và có thể trôi theo dòng hải lưu hàng trăm ki-lô-mét giữa các đảo, lý do loài này phân bố rộng đến vậy. Con cái đắp tổ bằng thực vật mục, canh tổ suốt kỳ ấp và nhẹ nhàng ngậm con non trong miệng đưa xuống nước khi trứng nở. Nhiệt độ ổ trứng quyết định giới tính của con non.',
    threats: ['Săn bắt lấy da', 'Mất rừng ngập mặn', 'Xung đột với người', 'Thu bắt cho trại nuôi'],
    blurb: 'Cá sấu hoa cà là loài cá sấu lớn nhất còn tồn tại trên Trái Đất. Loài này phân bố rộng từ Ấn Độ đến Đông Nam Á và miền bắc Australia, nổi tiếng nhờ kích thước khổng lồ, lực cắn rất mạnh và khả năng thích nghi với cả môi trường nước ngọt lẫn nước mặn. Tuy nhiên loài này đã biến mất khỏi tự nhiên Việt Nam.' },

  { id: 'cong xanh', name: 'Công Xanh', binomial: 'Pavo muticus', enName: 'Green peafowl', lost: 'Không rõ', region: 'Vietnam', accent: '#3a3a36',
    photo: 'cong-xanh',
    status: 'EN',
    vnStatus: 'Chỉ còn vài quần thể nhỏ, chủ yếu ở Yok Đôn và Cát Tiên.',
    facts: [
      { label: 'Dài (cả đuôi)', value: 'đến 3 m' },
      { label: 'Cân nặng', value: '3,8–5 kg' },
      { label: 'Toàn cầu', value: '10.000–20.000' },
    ],
    habitat: 'Rừng khộp thưa, rừng ven sông và trảng cỏ ở vùng thấp. Từng phổ biến khắp Đông Nam Á, nay chỉ còn các quần thể cô lập ở Campuchia và một số vùng giáp ranh của Việt Nam, quan trọng nhất là Yok Đôn và Cát Tiên.',
    traits: 'Khác với công Ấn Độ quen thuộc, công xanh có cổ phủ vảy lông xanh lục ánh kim, mào dựng thẳng như một chùm lông và dáng cao thanh hơn hẳn. Cả con trống lẫn con mái đều có bộ lông rực rỡ. Con trống xòe bộ lông đuôi dài tới 2 mét thành hình quạt với hàng trăm "mắt" để khoe mẽ. Chúng ngủ đêm trên cành cao, kiếm ăn dưới đất với hạt, quả, côn trùng và cả rắn nhỏ.',
    threats: ['Săn bắt lấy thịt và lông', 'Thu nhặt trứng', 'Mất rừng khộp', 'Xáo trộn từ con người'],
    blurb: 'Công xanh từng phân bố rộng ở nhiều quốc gia Đông Nam Á, nhưng hiện phạm vi sống đã bị thu hẹp do mất sinh cảnh, săn bắt và xáo trộn từ hoạt động của con người.' },

  { id: 'Sao la', name: 'Sao La', binomial: 'Pseudoryx nghetinhensis', enName: 'Saola', lost: 'Không rõ', region: 'Vietnam', accent: '#55512f',
    photo: 'sao-la',
    status: 'CR',
    vnStatus: 'Không có ghi nhận xác thực nào kể từ năm 2013. Có thể chỉ còn vài chục cá thể.',
    facts: [
      { label: 'Còn lại', value: '<100' },
      { label: 'Cân nặng', value: '80–100 kg' },
      { label: 'Dài sừng', value: 'đến 50 cm' },
    ],
    habitat: 'Rừng thường xanh ẩm trên các dãy núi Trường Sơn dọc biên giới Việt – Lào, ở độ cao 400–1.000 m. Sao la sống gần các dòng suối trong mùa mưa và di chuyển xuống thấp hơn vào mùa khô. Không một cá thể nào tồn tại trong nuôi nhốt ở bất kỳ đâu trên thế giới.',
    traits: 'Cao 80–90 cm ở vai, bộ lông nâu sẫm với các mảng trắng nổi bật trên mặt. Cả con đực và con cái đều có hai chiếc sừng dài, gần như song song, có thể dài khoảng 50 cm. Mặc dù trông giống linh dương, các nghiên cứu cho thấy chúng có họ hàng gần với bò và trâu hơn. Sao la còn có tuyến mùi trước mắt lớn nhất trong các loài thú, mở ra thành một nắp da mà chúng vén lên để đánh dấu lãnh thổ.',
    threats: ['Bẫy dây', 'Chó săn', 'Mất sinh cảnh', 'Quần thể quá nhỏ và phân tán'],
    timeline: [
      { year: '1992', text: 'Được khoa học phát hiện tại Vũ Quang, loài thú lớn mới đầu tiên sau hơn 50 năm.' },
      { year: '1998', text: 'Lần đầu tiên được máy ảnh tự động ghi hình trong tự nhiên.' },
      { year: '2013', text: 'Bẫy ảnh của WWF và cơ quan chức năng tại Quảng Nam ghi được một cá thể, ghi nhận xác thực cuối cùng cho đến nay.' },
      { year: 'Nay', text: 'Hơn 75.000 chiếc bẫy dây đã được gỡ khỏi các khu bảo tồn sao la trong 5 năm.' },
    ],
    blurb: 'Sao la thường được mệnh danh là "kỳ lân châu Á", không phải vì chỉ có sừng mà vì chúng hiếm đến mức hầu như không ai bắt gặp ngoài tự nhiên. Cả con đực và con cái đều có hai chiếc sừng dài, gần như song song, có thể dài khoảng 50 cm, cùng các mảng lông trắng nổi bật trên mặt. Mặc dù trông giống linh dương, các nghiên cứu cho thấy chúng có họ hàng gần với bò và trâu hơn.' },
];
